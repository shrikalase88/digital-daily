import { NextRequest, NextResponse } from "next/server";
import { RATE_LIMIT, getClientIP, checkRateLimit, cacheStore, CACHE_TTL } from "@/lib/middleware";
import { circuitBreakers, CircuitState } from "@/lib/circuit-breaker";
import { validateQuotes } from "@/lib/market-validation";

export const dynamic = "force-dynamic";

interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
  series?: number[];
  unit?: string;
}
const INSTRUMENTS: [string,string,string][] = [
 ["USDINR=X","USD / INR","₹"],["EURINR=X","EUR / INR","₹"],["GC=F","Gold (COMEX)","$"],["CL=F","Crude WTI","$"],["BTC-USD","Bitcoin","$"],["ETH-USD","Ethereum","$"],
];

async function fetchYahooIndex(symbolCode: string, displayName: string): Promise<StockData | null> {
  return circuitBreakers.yahooFinance.execute(async () => {
    const timestamp = Date.now();
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbolCode)}?timestamp=${timestamp}`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Accept: "application/json",
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) throw new Error(`Yahoo Finance error: ${res.status}`);
    const data = await res.json();

    const meta = data.chart?.result?.[0]?.meta;
    if (!meta) throw new Error("No data from Yahoo Finance");

    const currentPrice = meta.regularMarketPrice || meta.previousClose || 0;
    const previousClose = meta.previousClose || meta.chartPreviousClose || currentPrice;
    const change = currentPrice - previousClose;
    const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

    const closes: number[] = (data.chart?.result?.[0]?.indicators?.quote?.[0]?.close || []).filter((v: unknown) => typeof v === "number");
    return {
      symbol: displayName,
      price: Math.round(currentPrice * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      lastUpdated: meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : new Date().toISOString(),
      series: closes.slice(-24),
    };
  });
}

function fetchBSESensex() {
  return fetchYahooIndex("^BSESN", "BSE Sensex");
}

function fetchNSENifty() {
  return fetchYahooIndex("^NSEI", "NSE Nifty");
}

export async function GET(request: NextRequest) {
  try {
    const clientIP = getClientIP(request);
    const rateLimit = checkRateLimit(clientIP);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": RATE_LIMIT.maxRequests.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": Math.ceil(rateLimit.resetTime / 1000).toString(),
            "Retry-After": Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // Determine IST market schedule (Mon–Fri, 9:15 AM – 3:30 PM IST)
    const nowDate = new Date();
    const dayOfWeek = nowDate.toLocaleString("en-US", { timeZone: "Asia/Kolkata", weekday: "short" });
    const isWeekend = dayOfWeek === "Sat" || dayOfWeek === "Sun";
    const istHour = nowDate.toLocaleString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false });
    const istMinute = nowDate.toLocaleString("en-US", { timeZone: "Asia/Kolkata", minute: "numeric" });
    const currentTime = parseInt(istHour, 10) * 60 + parseInt(istMinute, 10);
    const marketOpen = 9 * 60 + 15; // 9:15 AM
    const marketClose = 15 * 60 + 30; // 3:30 PM
    const isMarketOpen = !isWeekend && currentTime >= marketOpen && currentTime <= marketClose;

    const cached = cacheStore.get("stocks");
    const rateLimitLimit = RATE_LIMIT.maxRequests.toString();

    if (!isMarketOpen) {
      const now = Date.now();
      if (cached && now - cached.timestamp < 300000) {
        return NextResponse.json(cached.data, {
          headers: {
            "X-RateLimit-Limit": rateLimitLimit,
            "X-RateLimit-Remaining": rateLimit.remaining.toString(),
            "X-Cache": "HIT",
            "X-Market-Status": "CLOSED",
          },
        });
      }
    }

    // Fetch fresh data with circuit breaker protection
    const [bse, nse, ...extra] = await Promise.allSettled([
      fetchBSESensex(),
      fetchNSENifty(),
      ...INSTRUMENTS.map(([code,name]) => fetchYahooIndex(code,name)),
    ]);
    const rawInstruments = extra.flatMap((r,i)=> r.status==="fulfilled"&&r.value ? [{...r.value, unit: INSTRUMENTS[i][2]}] : []);
    const validated = validateQuotes(rawInstruments); const instruments = validated.quotes; const validationIssues = validated.issues;

    // Handle circuit breaker open state
    const idxValidated = validateQuotes([bse,nse].flatMap(r=>r.status==="fulfilled"&&r.value?[r.value]:[]));
    validationIssues.push(...idxValidated.issues);
    const bseData = idxValidated.quotes.find(q=>q.symbol==="BSE Sensex") ?? null;
    const nseData = idxValidated.quotes.find(q=>q.symbol==="NSE Nifty") ?? null;

    if (!bseData && !nseData) {
      // Try to serve stale cache
      if (cached) {
        return NextResponse.json(cached.data, {
          headers: {
            "X-Cache": "STALE",
            "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
          },
        });
      }

      const circuitState = circuitBreakers.yahooFinance.getState();
      return NextResponse.json(
        {
          error: "Market data temporarily unavailable",
          circuitState,
        },
        {
          status: circuitState === CircuitState.OPEN ? 503 : 500,
          headers: {
            "Retry-After": "60",
          },
        }
      );
    }

    let marketStatus: "open" | "closed" | "pre-market" | "post-market";
    let marketStatusLabel: string;

    if (isWeekend) {
      marketStatus = "closed";
      marketStatusLabel = "Weekend · Market Closed";
    } else if (isMarketOpen) {
      marketStatus = "open";
      marketStatusLabel = "Market Open";
    } else if (currentTime < marketOpen && currentTime >= marketOpen - 60) {
      marketStatus = "pre-market";
      marketStatusLabel = "Pre-Market";
    } else {
      marketStatus = "closed";
      marketStatusLabel = "Market Closed";
    }

    const data = {
bse: bseData, nse: nseData,
      marketStatus,
      marketStatusLabel,
      instruments,
      validationIssues,
      validatedAt: new Date().toISOString(),
      source: "Yahoo Finance",
      disclaimer: "Delayed/reference data, not for trading. Gold/crude are global futures, not Indian retail prices.",
    };

    // Update cache
    const now = Date.now();
    cacheStore.set("stocks", {
      data,
      timestamp: now,
      hits: 0,
    });

    return NextResponse.json(data, {
      headers: {
        "X-RateLimit-Limit": rateLimitLimit,
        "X-RateLimit-Remaining": rateLimit.remaining.toString(),
        "X-Cache": "MISS",
        "X-Circuit-State": circuitBreakers.yahooFinance.getState(),
        "Cache-Control": `public, s-maxage=${CACHE_TTL.stocks / 1000}, stale-while-revalidate=120`,
      },
    });
  } catch (error) {
    console.error("Stocks API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock data" },
      { status: 500 }
    );
  }
}