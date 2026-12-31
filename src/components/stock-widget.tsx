"use client";

import { useState, useEffect, useCallback } from "react";

interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
  series?: number[]; stale?: boolean; ageMinutes?: number; source?: string;
}

interface StocksResponse { validationIssues?: string[]; validatedAt?: string;
  bse?: StockData;
  nse?: StockData;
  instruments?: (StockData & {unit?:string})[];
  disclaimer?: string;
  marketStatus?: "open" | "closed" | "pre-market" | "post-market";
  marketStatusLabel?: string;
}

export default function StockWidget() {
  const [stocks, setStocks] = useState<StocksResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStocks = useCallback(() => {
    fetch("/api/stocks")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch stocks");
        return res.json();
      })
      .then((data) => {
        setStocks(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load market data");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStocks();
    }, 0);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchStocks();
      }
    }, 15000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [fetchStocks]);

  if (loading) {
    return (
      <div data-pastel="markets" className="dd-pastel editorial-surface rounded-2xl p-6 animate-pulse">
        <div className="mb-4 h-3 w-20 rounded bg-black/[0.06]" />
        <div className="space-y-4">
          <div className="h-11 w-full rounded-lg bg-black/[0.04]" />
          <div className="h-11 w-full rounded-lg bg-black/[0.04]" />
        </div>
      </div>
    );
  }

  if (error || !stocks) {
    return <div data-pastel="markets" className="dd-pastel editorial-surface rounded-2xl p-6 text-xs text-zinc-600">Markets unavailable right now. Prices will reappear when the feed responds.</div>;
  }

  const isOpen = stocks.marketStatus === "open";

  return (
    <div data-pastel="markets" className="dd-pastel editorial-surface w-full max-w-full min-w-0 rounded-2xl p-4 min-[390px]:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
          Markets
        </h3>
        <span className="inline-flex items-center gap-2 text-[10px] font-mono text-zinc-600">
          {isOpen && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 live-dot" />}
          {stocks.marketStatusLabel || "Market Closed"}
        </span>
      </div>

      <div className="divide-y divide-black/[0.06]">
        {stocks.bse && (
          <div className="flex min-w-0 max-w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 first:pt-0 last:pb-0">
            <div>
              <p className="text-xs font-medium text-zinc-600">BSE Sensex</p>
              <p className="font-mono text-base font-semibold text-[#1d1d1f] tabular-nums">
                {stocks.bse.price.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="min-w-0 shrink-0 text-right font-mono tabular-nums">
              <p
                className={`text-xs font-semibold ${
                  stocks.bse.change >= 0 ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {stocks.bse.change >= 0 ? "+" : ""}
                {stocks.bse.changePercent.toFixed(2)}%
              </p>
              <p className="text-[11px] text-zinc-500">
                {stocks.bse.change >= 0 ? "+" : ""}
                {stocks.bse.change.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {stocks.nse && (
          <div className="flex min-w-0 max-w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 first:pt-0 last:pb-0">
            <div>
              <p className="text-xs font-medium text-zinc-600">Nifty 50</p>
              <p className="font-mono text-base font-semibold text-[#1d1d1f] tabular-nums">
                {stocks.nse.price.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="min-w-0 shrink-0 text-right font-mono tabular-nums">
              <p
                className={`text-xs font-semibold ${
                  stocks.nse.change >= 0 ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {stocks.nse.change >= 0 ? "+" : ""}
                {stocks.nse.changePercent.toFixed(2)}%
              </p>
              <p className="text-[11px] text-zinc-500">
                {stocks.nse.change >= 0 ? "+" : ""}
                {stocks.nse.change.toFixed(2)}
              </p>
            </div>
          </div>
        )}
      </div>
      {stocks.instruments && stocks.instruments.length>0 && (
        <div className="mt-4 grid w-full max-w-full grid-cols-[minmax(0,1fr)] gap-2 min-[430px]:grid-cols-2">
          {stocks.instruments.map(inst=>{
            const s=inst.series||[]; const min=Math.min(...s,inst.price), max=Math.max(...s,inst.price); const range=(max-min)||1;
            const pts=s.map((v,i)=>`${(i/Math.max(1,s.length-1))*100},${28-((v-min)/range)*24}`).join(" ");
            return <div key={inst.symbol} className="min-w-0 rounded-xl border border-black/[0.06] bg-white/70 p-2">
              <p className="text-[11px] font-medium text-zinc-600">{inst.symbol}</p>
              <p className="font-mono text-sm font-semibold tabular-nums">{inst.unit||""}{inst.price.toLocaleString("en-IN",{maximumFractionDigits:2})}</p>
              <p className={`font-mono text-[11px] ${inst.change>=0?"text-emerald-700":"text-rose-700"}`}>{inst.change>=0?"+":""}{inst.changePercent.toFixed(2)}%</p><p className="break-words text-[10px] leading-relaxed text-zinc-500">{inst.stale?"Stale · ":""}{new Date(inst.lastUpdated).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})} IST · Yahoo Finance</p>
              {s.length>1&&<svg viewBox="0 0 100 30" className="mt-1 h-6 w-full" role="img" aria-label={`${inst.symbol} intraday trend`}><polyline points={pts} fill="none" stroke={inst.change>=0?"#047857":"#be123c"} strokeWidth="2"/></svg>}
            </div>})}
        </div>)}
      <p className="mt-4 break-words text-[10px] leading-relaxed text-zinc-500">{(stocks.bse?.stale||stocks.nse?.stale) ? "Stale data — last market close. " : ""}{stocks.validationIssues?.length ? `Withheld ${stocks.validationIssues.length} implausible series. ` : ""}{stocks.disclaimer ? stocks.disclaimer+" " : ""}Source: Yahoo Finance (BSE/NSE indices) · As of {new Date(stocks.bse?.lastUpdated || stocks.nse?.lastUpdated || "").toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" })} IST · Delayed/reference, not for trading.</p>
    </div>
  );
}
