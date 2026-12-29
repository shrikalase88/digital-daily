"use client";

import Image from "next/image";
import { useState } from "react";
import type { Article } from "@/lib/types";
import { timeAgo, formatAbsolute, useIsMounted } from "@/lib/utils";
import { getCategoryTheme } from "@/lib/themes";

export default function HeroSection({
  featured,
  trending,
}: {
  featured: Article[];
  trending: Article[];
}) {
  const main = featured[0];
  const isMounted = useIsMounted();
  const [imgFailed, setImgFailed] = useState(false);

  if (!main) return null;

  const showImage = main.imageUrl && !imgFailed;
  const theme = getCategoryTheme(main.category);

  return (
    <section className="mb-10" aria-label="Lead story and top briefing">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Lead Story (8 columns) */}
        <article className="editorial-surface editorial-card group relative overflow-hidden rounded-2xl lg:col-span-8">
          <a
            href={main.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col h-full"
          >
            {showImage && (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EFECE6]">
                <Image
                  src={main.imageUrl!}
                  alt={main.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  onError={() => setImgFailed(true)}
                />
              </div>
            )}

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-7 space-y-2.5 bg-white">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                  <span className={theme.accentText}>{theme.shortLabel}</span>
                  <span className="text-zinc-300">·</span>
                  <span className="text-zinc-600 normal-case font-medium tracking-normal">
                    {main.source}
                  </span>
                  <span className="text-zinc-300">·</span>
                  <span className="text-zinc-500 normal-case font-mono tracking-normal">
                    {isMounted ? `${timeAgo(main.publishedAt)} · ${formatAbsolute(main.publishedAt)}` : "now"}
                  </span>
                </div>

                <h1 className="font-[family-name:var(--font-editorial)] text-2xl sm:text-3xl lg:text-[2.15rem] font-bold leading-[1.15] tracking-tight text-[#141413] group-hover:text-black transition-colors">
                  {main.title}
                </h1>

                {main.description && (
                  <p className="line-clamp-2 text-sm text-zinc-600 leading-relaxed max-w-2xl">
                    {main.description}
                  </p>
                )}
              </div>
            </div>
          </a>
        </article>

        {/* Top Briefing (4 columns) */}
        <aside className="editorial-surface rounded-2xl p-5 lg:col-span-4 flex flex-col">
          <div className="pb-3 mb-2 border-b border-black/[0.08] flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Top Briefing
            </h2>
            <span className="text-[11px] font-mono text-zinc-500">
              Latest {Math.min(5, trending.length)}
            </span>
          </div>

          <div className="divide-y divide-black/[0.06] flex-1 flex flex-col justify-between">
            {trending.slice(0, 5).map((article, i) => {
              const t = getCategoryTheme(article.category);
              return (
                <a
                  key={article.id + i}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block py-3 first:pt-1 last:pb-1 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-[10px] mb-1">
                    <span className={`font-semibold uppercase tracking-wider ${t.accentText}`}>
                      {t.shortLabel}
                    </span>
                    <span className="text-zinc-300">·</span>
                    <span className="text-zinc-600 truncate">{article.source}</span>
                    <span className="text-zinc-300">·</span>
                    <span className="text-zinc-500 font-mono shrink-0">
                      {isMounted ? `${timeAgo(article.publishedAt)} · ${formatAbsolute(article.publishedAt)}` : "now"}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-[13px] font-medium leading-snug text-[#141413] group-hover:text-black transition-colors">
                    {article.title}
                  </p>
                </a>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}
