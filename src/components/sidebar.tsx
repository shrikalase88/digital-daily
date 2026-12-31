"use client";

import type { Article } from "@/lib/types";
import { timeAgo, useIsMounted } from "@/lib/utils";
import { getCategoryTheme } from "@/lib/themes";
import WeatherWidget from "@/components/weather-widget";
import StockWidget from "@/components/stock-widget";
import ArticleThumbnail from "@/components/article-thumbnail";

export default function Sidebar({
  moreStories,
}: {
  moreStories: Article[];
}) {
  const isMounted = useIsMounted();

  return (
    <aside className="w-full max-w-full min-w-0 space-y-6 lg:sticky lg:top-[104px] self-start">
      <WeatherWidget />
      <StockWidget />

      {moreStories.length > 0 && (
        <div data-pastel="news" className="dd-pastel editorial-surface w-full max-w-full min-w-0 rounded-2xl p-4 min-[390px]:p-6">
          <div className="pb-4 mb-2 border-b border-black/[0.06] flex items-center justify-between">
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
                  href={`/story/${article.id}`}
                  className="group block py-4 first:pt-1 last:pb-1 transition-colors"
                >
                  <div className="flex min-w-0 max-w-full gap-4"><div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] leading-relaxed">
                    <span className={`font-semibold uppercase tracking-wider ${theme.accentText}`}>
                      {theme.shortLabel}
                    </span>
                    <span className="text-zinc-300">·</span>
                    <span className="min-w-0 break-words text-zinc-600">{article.source}</span>
                    <span className="text-zinc-300">·</span>
                    <span className="font-mono text-zinc-500">
                      {isMounted ? timeAgo(article.publishedAt) : "now"}
                    </span>
                  </div>

                  <p className="line-clamp-3 text-[13px] font-medium leading-snug text-[#1d1d1f] group-hover:underline group-hover:underline-offset-4">
                    {article.title}
                  </p></div>
                  <ArticleThumbnail article={article} className="aspect-[4/3] w-[72px] shrink-0 rounded-lg" sizes="72px" /></div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
