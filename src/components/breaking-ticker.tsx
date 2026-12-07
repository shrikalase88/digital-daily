"use client";

import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/types";

const TICKER_INTERVAL = 5000;

interface BreakingTickerProps {
  articles: Article[];
  onWatchStories: () => void;
}

export default function BreakingTicker({
  articles,
  onWatchStories,
}: BreakingTickerProps) {
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    if (articles.length <= 1) return;
    const timer = setInterval(() => {
      setTickerIndex((i) => (i + 1) % articles.length);
    }, TICKER_INTERVAL);
    return () => clearInterval(timer);
  }, [articles.length]);

  if (articles.length === 0) return null;

  const active = articles[tickerIndex % articles.length];
  if (!active) return null;

  return (
    <div className="mx-auto mb-3 mt-2 max-w-7xl 2xl:max-w-[1536px] px-4 sm:px-6 lg:px-8">
      <div className="ios-glass rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 border border-rose-500/25 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="flex-shrink-0 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400 live-badge-beacon" />
            Breaking
          </span>
          <div className="overflow-hidden min-w-0 flex-1">
            <p className="truncate text-xs sm:text-sm text-zinc-300 font-medium">
              <a
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                {active.title}
              </a>
            </p>
          </div>
        </div>

        <button
          onClick={onWatchStories}
          className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-rose-300 hover:text-white transition-colors shrink-0"
        >
          Watch 60s <ArrowRight size={11} />
        </button>
      </div>
    </div>
  );
}
