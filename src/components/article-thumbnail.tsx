"use client";
import Image from "next/image";
import { useState } from "react";
import type { Article } from "@/lib/types";
import { getCategoryTheme } from "@/lib/themes";
import { sourceInitials, thumbnailPalette } from "@/lib/thumbnail";

/**
 * Every story gets a visual. Real publisher image when available (Next Image
 * optimisation/proxy, lazy by default, fixed aspect box = no layout shift);
 * otherwise a quiet generated plate: muted category palette, source initials
 * in editorial serif, category label. Never blank grey.
 */
export default function ArticleThumbnail({
  article,
  className = "aspect-[16/10] w-full",
  sizes = "(max-width:640px) 50vw, 384px",
  priority = false,
  label = false,
}: {
  article: Article;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Show source name on the fallback plate (large thumbs only). */
  label?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const show = article.imageUrl && !failed;
  const [from, to] = thumbnailPalette(article);
  const theme = getCategoryTheme(article.category);
  return (
    <span
      className={`relative block shrink-0 overflow-hidden bg-[#f5f5f7] ${className}`}
      aria-hidden="true"
    >
      {show ? (
        <>
          {!loaded && <span className="absolute inset-0 dd-shimmer" />}
          <Image
            src={article.imageUrl!}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        </>
      ) : (
        <span
          className="absolute inset-0 flex flex-col items-start justify-between p-[9%]"
          style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
        >
          <span className="text-[9px] font-semibold uppercase tracking-[.16em] text-white/60">
            {theme.shortLabel}
          </span>
          <span className="font-[family-name:var(--font-editorial)] text-[clamp(18px,3.2vw,34px)] font-bold leading-none tracking-tight text-white/90">
            {sourceInitials(article.source)}
          </span>
          {label && (
            <span className="max-w-full break-words text-[10px] font-medium uppercase tracking-[.12em] text-white/55">
              {article.source}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
