"use client";

import Image from "next/image";
import { useState } from "react";
import { Bookmark, BookmarkCheck, Share2, Check } from "lucide-react";
import type { Article } from "@/lib/types";
import { accessLabel } from "@/lib/classify";
import { timeAgo, formatAbsolute, useIsMounted } from "@/lib/utils";
import { useBookmarks } from "@/hooks/use-bookmarks";
import type { ViewMode } from "./view-mode-toggle";
import { motion, useReducedMotion } from "framer-motion";
import { getCategoryTheme } from "@/lib/themes";
import ArticleThumbnail from "./article-thumbnail";

interface NewsCardProps {
  article: Article;
  viewMode?: ViewMode;
  priority?: boolean;
}

export default function NewsCard({
  article,
  viewMode = "bento",
  priority = false,
}: NewsCardProps) {
  const mounted = useIsMounted(); const reduce=useReducedMotion(); const theme=getCategoryTheme(article.category);
  const { bookmarks, toggleBookmark } = useBookmarks();
  const isBookmarked = bookmarks.includes(article.id);
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const showImage = article.imageUrl && !imgFailed;

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          url: `${window.location.origin}/story/${article.id}`,
        });
      } else {
        await navigator.clipboard.writeText(`${window.location.origin}/story/${article.id}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      /* ignore */
    }
  };

  /* ── 1. Compact Wire List Mode ── */
  if (viewMode === "compact") {
    return (
      <article className="group relative flex w-full max-w-full min-w-0 items-center justify-between gap-3 border-b border-black/[0.07] py-3.5 px-2 transition-colors hover:bg-white/80 rounded-lg">
        <a
          href={`/story/${article.id}`}
          className="absolute inset-0 z-0"
          aria-label={article.title}
        />

        <div className="flex-1 min-w-0 z-10 pointer-events-none">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-zinc-500 mb-1">
            <span className="min-w-0 break-words font-medium text-zinc-700">{article.source}</span>
            <span className="text-zinc-300">·</span>
            <span className="font-mono text-zinc-500">
              {mounted ? `${timeAgo(article.publishedAt)} · ${formatAbsolute(article.publishedAt)}` : "now"}
            </span>
          </div>
          <h3 className="text-sm font-medium text-[#1d1d1f] leading-snug line-clamp-2 group-hover:text-black transition-colors">
            {article.title}
          </h3>
        </div>

        <ArticleThumbnail article={article} className="aspect-[4/3] w-[76px] shrink-0 rounded-lg min-[390px]:w-[96px]" sizes="96px" />
        <div className="flex items-center gap-1 shrink-0 z-20">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleBookmark(article.id);
            }}
            className={`grid h-11 w-11 place-items-center rounded-md transition-colors ${
              isBookmarked
                ? "text-amber-600"
                : "text-zinc-400 hover:text-[#1d1d1f]"
            }`}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark article"}
          >
            {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          </button>
        </div>
      </article>
    );
  }

  /* ── 2. Visual Magazine Card Mode ── */
  if (viewMode === "visual") {
    return (
      <article className="group relative flex w-full max-w-full min-w-0 flex-col aspect-[4/5] rounded-2xl overflow-hidden editorial-surface editorial-card">
        <a
          href={`/story/${article.id}`}
          className="absolute inset-0 z-0"
          aria-label={article.title}
        />

        {showImage ? (
          <>
            {!imgLoaded && <div className="absolute inset-0 bg-[#f5f5f7] animate-pulse" />}
            <Image
              src={article.imageUrl!}
              alt={article.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
              loading={priority ? "eager" : "lazy"}
              className={`object-cover  ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
            />
          </>
        ) : (
          <ArticleThumbnail article={article} label className="absolute inset-0 h-full w-full" sizes="(max-width:640px) 100vw, 33vw" />
        )}

        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-black/55 [mask-image:linear-gradient(to_top,black,transparent)] z-10" />

        <div className="relative z-20 p-3.5 flex items-center justify-end gap-1.5">
          <button
            onClick={handleShare}
            className="grid h-11 w-11 place-items-center rounded-lg bg-black/60 border border-white/20 text-zinc-200 hover:text-white transition-colors"
            aria-label="Share"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleBookmark(article.id);
            }}
            className={`grid h-11 w-11 place-items-center rounded-lg border transition-colors ${
              isBookmarked
                ? "bg-amber-500/25 border-amber-400/50 text-amber-300"
                : "bg-black/50 border-white/15 text-zinc-200 hover:text-white"
            }`}
            aria-label="Bookmark"
          >
            {isBookmarked ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
          </button>
        </div>

        <div className="relative z-20 mt-auto p-4 sm:p-5 space-y-1.5 pointer-events-none">
          <span className="block break-words text-[11px] font-medium leading-relaxed text-zinc-300">
            {article.source} · {mounted ? `${timeAgo(article.publishedAt)} · ${formatAbsolute(article.publishedAt)}` : "now"}
          </span>
          <h3 className="text-sm sm:text-base font-semibold text-white leading-snug line-clamp-3">
            {article.title}
          </h3>
        </div>
      </article>
    );
  }

  /* ── 3. Default Editorial Grid Card ── */
  return (
    <motion.article initial={reduce?false:{opacity:0}} whileInView={{opacity:1}} viewport={{once:true,margin:"-40px"}} transition={{duration:.25}} className="editorial-surface editorial-card group relative flex h-full w-full max-w-full min-w-0 flex-col overflow-hidden rounded-2xl">
      <a
        href={`/story/${article.id}`}
        className="absolute inset-0 z-0"
        aria-label={article.title}
      />

      <span className="relative z-10 block shrink-0 pointer-events-none">
        <ArticleThumbnail article={article} label priority={priority} className="aspect-[16/10] w-full" sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 384px" />
      </span>

      <div className="relative p-4 flex flex-col flex-1 min-w-0 z-10 pointer-events-none"><span className={`mb-2 text-[11px] font-semibold uppercase tracking-[.08em] ${theme.accentText}`}>{theme.shortLabel}</span>
        <h3
          className={`font-semibold text-[#1d1d1f] leading-snug tracking-tight group-hover:text-black transition-colors ${
            "text-[15px] line-clamp-3"
          }`}
        >
          {article.title}
        </h3>

        {article.description && (
          <p className="mt-2 text-xs text-zinc-600 leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}

        <div className="mt-auto min-w-0 pt-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 text-[11px] leading-relaxed text-zinc-500">
            <span className="min-w-0 break-words font-medium text-zinc-700">{article.source}</span>
            <span className="ml-auto text-right text-[10px] leading-relaxed text-zinc-500">{accessLabel(article.source)}</span>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="min-w-0 break-words font-mono text-[11px] leading-relaxed text-zinc-500">
              {mounted ? `${timeAgo(article.publishedAt)} · ${formatAbsolute(article.publishedAt)}` : "now"}
            </span>
          <div className="-mr-2 relative z-20 flex shrink-0 items-center pointer-events-auto">
            <button
              onClick={handleShare}
              className="grid h-11 w-11 place-items-center text-zinc-400 hover:text-[#1d1d1f] transition-colors rounded-md sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
              aria-label="Share story"
            >
              {copied ? <Check size={13} className="text-emerald-700" /> : <Share2 size={13} />}
            </button>

            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleBookmark(article.id);
              }}
              className={`grid h-11 w-11 place-items-center rounded-md transition-all ${
                isBookmarked
                  ? "text-amber-600 opacity-100"
                  : "text-zinc-400 hover:text-[#1d1d1f] sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
              }`}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark article"}
            >
              {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            </button>
          </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
