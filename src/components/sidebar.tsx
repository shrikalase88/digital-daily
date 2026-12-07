"use client";

import type { Article } from "@/lib/types";
import { timeAgo, useIsMounted } from "@/lib/utils";
import { getCategoryTheme } from "@/lib/themes";
import WeatherWidget from "@/components/weather-widget";
import StockWidget from "@/components/stock-widget";

export default function Sidebar({
  moreStories,
}: {
  moreStories: Article[];
}) {
  const isMounted = useIsMounted();

  return (
    <aside className="space-y-5 lg:sticky lg:top-[104px] self-start">
      <WeatherWidget />
      <StockWidget />

      {moreStories.length > 0 && (
        <div className="editorial-surface rounded-2xl p-5">
          <div className="pb-3 mb-2 border-b border-black/[0.06] flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Also in the News
            </h3>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {moreStories.slice(0, 5).map((article, i) => {
              const theme = getCategoryTheme(article.category);
              return (
                <a
                  key={article.id + i}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block py-3 first:pt-1 last:pb-1 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-[10px] mb-1">
                    <span className={`font-semibold uppercase tracking-wider ${theme.accentText}`}>
                      {theme.shortLabel}
                    </span>
                    <span className="text-zinc-300">·</span>
                    <span className="text-zinc-600 truncate">{article.source}</span>
                    <span className="text-zinc-300">·</span>
                    <span className="text-zinc-500 font-mono shrink-0">
                      {isMounted ? timeAgo(article.publishedAt) : "now"}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-[13px] font-medium leading-snug text-[#141413] group-hover:text-black transition-colors">
                    {article.title}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
