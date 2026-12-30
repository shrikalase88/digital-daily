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
      <article className="group relative flex items-center justify-between gap-4 border-b border-black/[0.07] py-3.5 px-2 transition-colors hover:bg-white/80 rounded-lg">
        <a
          href={`/story/${article.id}`}
          className="absolute inset-0 z-0"
          aria-label={article.title}
        />

        <div className="flex-1 min-w-0 z-10 pointer-events-none">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 mb-1">
            <span className="font-medium text-zinc-700 truncate">{article.source}</span>
            <span className="text-zinc-300">·</span>
            <span className="font-mono text-zinc-500 shrink-0">
              {mounted ? `${timeAgo(article.publishedAt)} · ${formatAbsolute(article.publishedAt)}` : "now"}
            </span>
          </div>
          <h3 className="text-sm font-medium text-[#141413] leading-snug line-clamp-2 group-hover:text-black transition-colors">
            {article.title}
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0 z-20">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleBookmark(article.id);
            }}
            className={`p-1.5 rounded-md transition-colors ${
              isBookmarked
                ? "text-amber-600"
                : "text-zinc-400 hover:text-[#141413]"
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
      <article className="group relative flex flex-col aspect-[4/5] rounded-[24px] shadow-xl overflow-hidden editorial-surface editorial-card">
        <a
          href={`/story/${article.id}`}
          className="absolute inset-0 z-0"
          aria-label={article.title}
        />

        {showImage ? (
          <>
            {!imgLoaded && <div className="absolute inset-0 bg-[#EFECE6] animate-pulse" />}
            <Image
              src={article.imageUrl!}
              alt={article.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
              loading={priority ? "eager" : "lazy"}
              className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
            />
          </>
        ) : (
          <div className="absolute inset-0 dd-no-image" aria-hidden="true" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 z-10" />

        <div className="relative z-20 p-3.5 flex items-center justify-end gap-1.5">
          <button
            onClick={handleShare}
            className="grid h-11 w-11 place-items-center rounded-lg bg-black/50 backdrop-blur-sm border border-white/15 text-zinc-200 hover:text-white transition-colors"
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
            className={`grid h-11 w-11 place-items-center rounded-lg backdrop-blur-sm border transition-colors ${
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
          <span className="text-[11px] text-zinc-300 block font-medium">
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
    <motion.article initial={reduce?false:{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:"-40px"}} transition={{duration:.5,ease:[.22,1,.36,1]}} className="editorial-surface editorial-card group relative flex h-full w-full flex-col overflow-hidden rounded-[24px]">
      <a
        href={`/story/${article.id}`}
        className="absolute inset-0 z-0"
        aria-label={article.title}
      />

      {!showImage && <div className="dd-no-image relative aspect-[16/7] w-full shrink-0" aria-hidden="true"><span className="absolute bottom-3 left-4 text-[10px] font-bold uppercase tracking-[.18em] text-white/85">{article.source}</span></div>}
      {showImage && (
        <div className="relative w-full bg-[#EFECE6] overflow-hidden shrink-0 z-10 pointer-events-none">
          <div className="relative aspect-[16/10] w-full">
            {!imgLoaded && <div className="absolute inset-0 bg-[#EFECE6] animate-pulse" />}
            <Image
              src={article.imageUrl!}
              alt={article.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority}
              loading={priority ? "eager" : "lazy"}
              className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
            />
          </div>
        </div>
      )}

      <div className="relative p-4 flex flex-col flex-1 min-w-0 z-10 pointer-events-none"><span className={`mb-2 w-fit rounded-full bg-zinc-950/[0.05] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.14em] ${theme.accentText}`}>{theme.shortLabel}</span>
        <h3
          className={`font-semibold text-[#141413] leading-snug tracking-tight group-hover:text-black transition-colors ${
            showImage ? "text-[15px] line-clamp-3" : "text-base line-clamp-3"
          }`}
        >
          {article.title}
        </h3>

        {!showImage && article.description && (
          <p className="mt-2 text-xs text-zinc-600 leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 mt-auto">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 min-w-0">
            <span className="font-medium text-zinc-700 truncate">{article.source}</span>
            <span className="text-zinc-300">·</span>
            <span className="font-mono text-zinc-500 shrink-0">
              {mounted ? `${timeAgo(article.publishedAt)} · ${formatAbsolute(article.publishedAt)}` : "now"}
            </span>
          </div>

          <span className="text-[10px] text-zinc-500 shrink-0">{accessLabel(article.source)}</span>
          <div className="flex items-center gap-1 shrink-0 relative z-20 pointer-events-auto">
            <button
              onClick={handleShare}
              className="grid h-11 w-11 place-items-center text-zinc-400 hover:text-[#141413] transition-colors rounded-md sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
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
                  : "text-zinc-400 hover:text-[#141413] sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
              }`}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark article"}
            >
              {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
