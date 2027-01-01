"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Share2,
  Clock,
  Pause,
  Play,
  Check,
} from "lucide-react";
import type { Article, Category } from "@/lib/types";
import { getCategoryTheme } from "@/lib/themes";
import { timeAgo, estimateReadTime } from "@/lib/utils";
import { useBookmarks } from "@/hooks/use-bookmarks";
import { accessLabel } from "@/lib/classify";
import { buildSixtySecondSummary } from "@/lib/summary";
import ArticleThumbnail from "./article-thumbnail";

interface StoryViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: Article[];
  initialCategory?: Category | "All";
}

const STORY_DURATION_MS = 6000;

function StoryViewerContent({
  onClose,
  articles,
  initialCategory = "All",
}: {
  onClose: () => void;
  articles: Article[];
  initialCategory?: Category | "All";
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const { bookmarks, toggleBookmark } = useBookmarks();
  const startTimeRef = useRef<number>(0);
  const elapsedBeforePauseRef = useRef<number>(0);
  const activeBarRef = useRef<HTMLDivElement | null>(null);

  const filteredStories = articles
    .filter((a) => {
      if (initialCategory === "All" || !initialCategory) return true;
      return a.category === initialCategory;
    })
    .slice(0, 12);

  const totalStories = filteredStories.length;
  const currentArticle = filteredStories[currentIndex] || filteredStories[0];
  const isBookmarked = currentArticle ? bookmarks.includes(currentArticle.id) : false;
  const theme = currentArticle ? getCategoryTheme(currentArticle.category) : null;

  const resetProgressBar = useCallback(() => {
    elapsedBeforePauseRef.current = 0;
    startTimeRef.current = performance.now();
    if (activeBarRef.current) {
      activeBarRef.current.style.transform = "scaleX(0)";
    }
  }, []);

  const goTo = useCallback((idx: number) => {
    setCurrentIndex((curr) => {
      if (idx === curr || idx < 0 || idx >= totalStories) return curr;
      setDirection(idx > curr ? 1 : -1);
      resetProgressBar();
      return idx;
    });
  }, [totalStories, resetProgressBar]);

  const handleNext = useCallback(() => {
    setCurrentIndex((curr) => {
      if (curr < totalStories - 1) {
        setDirection(1);
        resetProgressBar();
        return curr + 1;
      }
      onClose();
      return curr;
    });
  }, [totalStories, onClose, resetProgressBar]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((curr) => {
      if (curr > 0) {
        setDirection(-1);
        resetProgressBar();
        return curr - 1;
      }
      return curr;
    });
  }, [resetProgressBar]);

  // Preload adjacent thumbnails so Next/Prev swaps instantly, no blank lag.
  useEffect(() => {
    [currentIndex - 1, currentIndex + 1, currentIndex + 2].forEach((i) => {
      const url = filteredStories[i]?.imageUrl;
      if (url) { const img = new window.Image(); img.src = url; }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, totalStories]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      if (!prev) {
        elapsedBeforePauseRef.current += performance.now() - startTimeRef.current;
      } else {
        startTimeRef.current = performance.now();
      }
      return !prev;
    });
  }, []);

  // GPU-composited progress animation via rAF with zero React re-renders
  useEffect(() => {
    if (isPaused || totalStories === 0) return;

    startTimeRef.current = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const totalElapsed = elapsedBeforePauseRef.current + (now - startTimeRef.current);
      const ratio = Math.min(1, totalElapsed / STORY_DURATION_MS);
      if (activeBarRef.current) {
        activeBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (ratio >= 1) {
        handleNext();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, currentIndex, handleNext, totalStories]);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === " ") {
        e.preventDefault();
        togglePause();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onClose, togglePause]);

  const handleHoldStart = () => {
    setIsPaused((prev) => {
      if (!prev) {
        elapsedBeforePauseRef.current += performance.now() - startTimeRef.current;
      }
      return true;
    });
  };

  const handleHoldEnd = () => {
    setIsPaused((prev) => {
      if (prev) {
        startTimeRef.current = performance.now();
      }
      return false;
    });
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentArticle) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: currentArticle.title,
          url: currentArticle.url,
        });
      } else {
        await navigator.clipboard.writeText(currentArticle.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* ignore */
    }
  };

  if (totalStories === 0 || !currentArticle) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 md:p-6 bg-black/55 ">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }} drag="x" dragConstraints={{left:0,right:0}} dragElastic={0.18} onDragEnd={(_,info)=>{if(info.offset.x<-70)handleNext();else if(info.offset.x>70)handlePrev();}}
        className="relative w-full h-full sm:h-[88vh] md:h-[600px] sm:max-w-md md:max-w-4xl bg-white sm:rounded-3xl border border-black/10 overflow-hidden flex flex-col shadow-xl text-[#1d1d1f]"
        onMouseDown={handleHoldStart}
        onMouseUp={handleHoldEnd}
        onTouchStart={handleHoldStart}
        onTouchEnd={handleHoldEnd}
      >
        {/* Top Story Progress Bars */}
        <div className="absolute top-4 left-0 right-0 z-30 px-4 flex gap-2">
          {filteredStories.map((_, idx) => {
            const isPast = idx < currentIndex;
            const isActive = idx === currentIndex;

            return (
              <div
                key={idx}
                className="h-1 flex-1 bg-black/20 rounded-full overflow-hidden cursor-pointer"
                onClick={(e) => { e.stopPropagation(); goTo(idx); }}
              >
                <div
                  ref={isActive ? activeBarRef : undefined}
                  className="h-full w-full bg-[#1d1d1f] md:bg-white md:mix-blend-difference origin-left rounded-full will-change-transform"
                  style={{
                    transform: isPast ? "scaleX(1)" : "scaleX(0)",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Top Bar Header Controls */}
        <div className="absolute top-8 left-0 right-0 z-30 px-4 md:px-6 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-1 border border-black/10 shadow-xs">
            <div>
              <span className="text-xs font-semibold text-[#1d1d1f] block leading-none">
                {currentArticle.source}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono mt-1 block">
                {timeAgo(currentArticle.publishedAt)} · {currentIndex + 1}/{totalStories}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={togglePause}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-white/90 border border-black/10 text-zinc-700 hover:text-[#1d1d1f] active:scale-95 transition-all shadow-xs"
              aria-label={isPaused ? "Play" : "Pause"}
            >
              {isPaused ? <Play size={13} className="ml-1" /> : <Pause size={13} />}
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 border border-black/10 text-zinc-700 hover:text-[#1d1d1f] active:scale-95 transition-all shadow-xs"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Desktop & Tablet Split View (>= md) vs Mobile Full Stack (< md) ── */}
        <div className="relative flex-1 w-full overflow-hidden flex flex-col md:flex-row pt-12 md:pt-0">
          {/* Left Column: Visual Image Cover */}
          <div className="relative flex-1 md:w-[55%] h-[50%] md:h-full bg-[#f5f5f7] overflow-hidden flex flex-col justify-end">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={currentArticle.id}
                custom={direction}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 32, scale: 1.015 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -32, scale: 0.99 }}
                transition={reduceMotion ? { duration: 0.15 } : { type: "spring", bounce: 0, duration: 0.38 }}
                className="absolute inset-0"
              >
                {currentArticle.imageUrl ? (
                  <Image
                    src={currentArticle.imageUrl}
                    alt={currentArticle.title}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 550px"
                  />
                ) : (
                  <ArticleThumbnail article={currentArticle} label className="absolute inset-0 h-full w-full" sizes="(max-width:768px) 100vw, 550px" />
                )}
              </motion.div>
            </AnimatePresence>
            {/* Warm the image cache for neighbours (hidden, same sizes) */}
            {[filteredStories[currentIndex - 1], filteredStories[currentIndex + 1]].map((a, i) =>
              a?.imageUrl ? (
                <span key={`preload-${a.id}-${i}`} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0">
                  <Image src={a.imageUrl} alt="" fill loading="eager" sizes="(max-width: 768px) 100vw, 550px" className="object-cover" />
                </span>
              ) : null,
            )}

            {/* Tap Navigation Zones */}
            <div
              className="absolute inset-y-0 left-0 w-1/3 z-20 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
            />
            <div
              className="absolute inset-y-0 right-0 w-2/3 z-20 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
            />

            {/* Floating Navigation Arrows */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              disabled={currentIndex === 0}
              className={`absolute left-4 top-1/2 -translate-y-1/2 z-30 h-9 w-9 items-center justify-center rounded-full bg-white/90 border border-black/10 text-[#1d1d1f] shadow-sm active:scale-95 transition-all ${
                currentIndex === 0
                  ? "opacity-0 pointer-events-none"
                  : "opacity-90 hover:opacity-100 flex"
              }`}
              aria-label="Previous story"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-30 h-9 w-9 items-center justify-center rounded-full bg-white/90 border border-black/10 text-[#1d1d1f] shadow-sm active:scale-95 opacity-90 hover:opacity-100 transition-all flex"
              aria-label="Next story"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="relative z-30 flex-1 md:w-[45%] p-6 md:p-8 md:pt-16 flex flex-col justify-between overflow-y-auto no-scrollbar pointer-events-auto bg-white">
            <motion.div key={currentArticle.id} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 16 }} animate={{ opacity: 1, x: 0 }} transition={reduceMotion ? { duration: 0.15 } : { type: "spring", bounce: 0, duration: 0.38 }} className="space-y-4">
              <div className="flex items-center gap-2 text-[11px]">
                <span className={`font-semibold uppercase tracking-wider ${theme?.accentText || "text-zinc-600"}`}>
                  {currentArticle.category}
                </span>
                <span className="text-zinc-300">·</span>
                <span className="flex items-center gap-1 text-zinc-500 font-mono">
                  <Clock size={11} />
                  {estimateReadTime(currentArticle.description || currentArticle.title)} min read
                </span>
              </div>

              <h2 className="font-[family-name:var(--font-editorial)] text-lg sm:text-xl md:text-2xl font-bold text-[#1d1d1f] leading-snug tracking-tight">
                {currentArticle.title}
              </h2>

              {currentArticle.description && (
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed line-clamp-4 md:line-clamp-6">
                  {currentArticle.description}
                </p>
              )}
              {(() => { const sum = buildSixtySecondSummary(currentArticle); return (<>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">⏱ 60-second summary · ~{sum.readSeconds}s</p>
              <p className="text-xs leading-relaxed text-zinc-700"><strong>What happened:</strong> {sum.whatHappened}</p>
              <p className="text-xs leading-relaxed text-zinc-700"><strong>Why it matters:</strong> {sum.whyItMatters}</p>
              <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-700">{sum.keyPoints.map((k, i) => <li key={i}>{k}</li>)}</ul>
              <p className="text-xs leading-relaxed text-zinc-700"><strong>What next:</strong> {sum.whatNext}</p>
              </>); })()}
              <p className="text-[11px] text-zinc-500">{accessLabel(currentArticle.source)} · Summary built from {currentArticle.source} publisher feed</p>
            </motion.div>

            {/* Bottom Actions and Keyboard hints on desktop */}
            <div className="flex gap-2 overflow-x-auto pb-4" aria-label="Briefing stories">
              {filteredStories.map((a, idx) => (
                <button key={a.id + idx} onClick={(e) => { e.stopPropagation(); goTo(idx); }}
                  aria-label={`Story ${idx + 1}: ${a.title}`} aria-current={idx === currentIndex}
                  className={`shrink-0 overflow-hidden rounded-lg outline-offset-2 transition-opacity ${idx === currentIndex ? "ring-2 ring-[#1d1d1f]" : "opacity-55 hover:opacity-90"}`}>
                  <ArticleThumbnail article={a} className="aspect-[4/3] w-[64px]" sizes="64px" />
                </button>
              ))}
            </div>
            <div className="pt-4 border-t border-black/[0.08] space-y-4">
              <div className="flex items-center justify-between gap-4">
                <a
                  href={`/story/${currentArticle.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d1d1f] text-white px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-zinc-800 active:scale-[0.98] transition-all"
                >
                  60-second summary
                </a>
                <a
                  href={currentArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Original article at ${currentArticle.source}`}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-black/15 px-4 py-2 text-xs font-medium text-zinc-600 active:scale-[0.98] transition-all"
                >
                  Original <ExternalLink size={13} />
                </a>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBookmark(currentArticle.id);
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border active:scale-95 transition-all ${
                    isBookmarked
                      ? "bg-amber-50 border-amber-300 text-amber-700"
                      : "bg-[#fbfbfd] border-black/10 text-zinc-600 hover:text-[#1d1d1f]"
                  }`}
                  aria-label="Bookmark"
                >
                  {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                </button>

                <button
                  onClick={handleShare}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fbfbfd] border border-black/10 text-zinc-600 hover:text-[#1d1d1f] active:scale-95 transition-all relative"
                  aria-label="Share story"
                >
                  {copied ? <Check size={18} className="text-emerald-700" /> : <Share2 size={18} />}
                  {copied && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 rounded bg-[#1d1d1f] px-2 py-1 text-[9px] font-bold text-white whitespace-nowrap">
                      Copied!
                    </span>
                  )}
                </button>
              </div>

              {/* Desktop Keyboard Hints */}
              <div className="hidden md:flex items-center justify-between text-[10px] text-zinc-500 font-mono pt-1">
                <span>
                  Navigate: <kbd className="rounded bg-[#fbfbfd] border border-black/10 px-1 py-1 text-zinc-700">←</kbd> <kbd className="rounded bg-[#fbfbfd] border border-black/10 px-1 py-1 text-zinc-700">→</kbd>
                </span>
                <span>
                  Pause: <kbd className="rounded bg-[#fbfbfd] border border-black/10 px-1 py-1 text-zinc-700">Space</kbd>
                </span>
                <span>
                  Close: <kbd className="rounded bg-[#fbfbfd] border border-black/10 px-1 py-1 text-zinc-700">Esc</kbd>
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function StoryViewerModal(props: StoryViewerModalProps) {
  if (!props.isOpen) return null;
  return (
    <AnimatePresence>
      <StoryViewerContent
        key={`${props.isOpen}-${props.initialCategory}`}
        onClose={props.onClose}
        articles={props.articles}
        initialCategory={props.initialCategory}
      />
    </AnimatePresence>
  );
}
