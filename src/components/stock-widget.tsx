"use client";

import { useState, useEffect, useCallback } from "react";

interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: string;
}

interface StocksResponse {
  bse?: StockData;
  nse?: StockData;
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
      <div className="editorial-surface rounded-2xl p-5 animate-pulse">
        <div className="mb-3 h-3 w-20 rounded bg-black/[0.06]" />
        <div className="space-y-3">
          <div className="h-11 w-full rounded-lg bg-black/[0.04]" />
          <div className="h-11 w-full rounded-lg bg-black/[0.04]" />
        </div>
      </div>
    );
  }

  if (error || !stocks) {
    return <div className="editorial-surface rounded-2xl p-5 text-xs text-zinc-600">Markets unavailable right now. Prices will reappear when the feed responds.</div>;
  }

  const isOpen = stocks.marketStatus === "open";

  return (
    <div className="editorial-surface rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between pb-2.5 border-b border-black/[0.06]">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
          Markets
        </h3>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-600">
          {isOpen && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 live-dot" />}
          {stocks.marketStatusLabel || "Market Closed"}
        </span>
      </div>

      <div className="divide-y divide-black/[0.06]">
        {stocks.bse && (
          <div className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-600">BSE Sensex</p>
              <p className="font-mono text-base font-semibold text-[#141413] tabular-nums">
                {stocks.bse.price.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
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
          <div className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-600">Nifty 50</p>
              <p className="font-mono text-base font-semibold text-[#141413] tabular-nums">
                {stocks.nse.price.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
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
      <p className="mt-3 text-[10px] text-zinc-500">Source: Yahoo Finance (BSE/NSE indices) · As of {new Date(stocks.bse?.lastUpdated || stocks.nse?.lastUpdated || "").toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" })} IST · Delayed/reference, not for trading.</p>
    </div>
  );
}
