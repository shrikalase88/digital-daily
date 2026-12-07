"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Share2,
  Sparkles,
  Clock,
  Pause,
  Play,
  Check,
} from "lucide-react";
import type { Article, Category } from "@/lib/types";
import { getCategoryTheme } from "@/lib/themes";
import { timeAgo, estimateReadTime } from "@/lib/utils";
import { useBookmarks } from "@/hooks/use-bookmarks";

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

  const handleNext = useCallback(() => {
    setCurrentIndex((curr) => {
      if (curr < totalStories - 1) {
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
        resetProgressBar();
        return curr - 1;
      }
      return curr;
    });
  }, [resetProgressBar]);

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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 md:p-6 bg-black/80 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-full sm:h-[88vh] md:h-[600px] sm:max-w-md md:max-w-4xl bg-[#121217] sm:rounded-3xl border border-white/10 overflow-hidden flex flex-col shadow-2xl"
        onMouseDown={handleHoldStart}
        onMouseUp={handleHoldEnd}
        onTouchStart={handleHoldStart}
        onTouchEnd={handleHoldEnd}
      >
        {/* Top Story Progress Bars */}
        <div className="absolute top-3 left-0 right-0 z-30 px-4 flex gap-1.5">
          {filteredStories.map((_, idx) => {
            const isPast = idx < currentIndex;
            const isActive = idx === currentIndex;

            return (
              <div
                key={idx}
                className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  resetProgressBar();
                  setCurrentIndex(idx);
                }}
              >
                <div
                  ref={isActive ? activeBarRef : undefined}
                  className="h-full w-full bg-white origin-left rounded-full will-change-transform"
                  style={{
                    transform: isPast ? "scaleX(1)" : "scaleX(0)",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Top Bar Header Controls */}
        <div className="absolute top-7 left-0 right-0 z-30 px-4 md:px-6 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/15">
              <Sparkles size={13} className="text-zinc-300" />
            </div>
            <div>
              <span className="text-xs font-semibold text-white tracking-wide block leading-none">
                {currentArticle.source}
              </span>
              <span className="text-[10px] text-zinc-400 font-mono mt-0.5 block">
                {timeAgo(currentArticle.publishedAt)} · {currentIndex + 1}/{totalStories}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={togglePause}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-zinc-300 hover:text-white active:scale-95 transition-all"
              aria-label={isPaused ? "Play" : "Pause"}
            >
              {isPaused ? <Play size={13} className="ml-0.5" /> : <Pause size={13} />}
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-zinc-300 hover:text-white active:scale-95 transition-all"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Desktop & Tablet Split View (>= md) vs Mobile Full Stack (< md) ── */}
        <div className="relative flex-1 w-full overflow-hidden flex flex-col md:flex-row pt-12 md:pt-14">
          {/* Left Column: Visual Image Cover */}
          <div className="relative flex-1 md:w-[55%] h-[55%] md:h-full bg-zinc-950 overflow-hidden flex flex-col justify-end">
            {currentArticle.imageUrl ? (
              <Image
                src={currentArticle.imageUrl}
                alt={currentArticle.title}
                fill
                priority
                className="object-cover transition-transform duration-700"
                sizes="(max-width: 768px) 100vw, 550px"
              />
            ) : (
              <div className="absolute inset-0 bg-zinc-900 flex items-center justify-center p-8">
                <Sparkles size={48} className="text-zinc-600" />
              </div>
            )}

            {/* Gradient Dark Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#121217] via-[#121217]/50 to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#121217] z-10" />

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
              className={`absolute left-3 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white active:scale-95 transition-all ${
                currentIndex === 0
                  ? "opacity-0 pointer-events-none"
                  : "opacity-80 hover:opacity-100 flex"
              }`}
              aria-label="Previous story"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white active:scale-95 opacity-80 hover:opacity-100 transition-all flex"
              aria-label="Next story"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="relative z-30 flex-1 md:w-[45%] p-5 md:p-8 flex flex-col justify-between overflow-y-auto no-scrollbar pointer-events-auto bg-[#121217]">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold border px-2.5 py-0.5 rounded-full tracking-wider uppercase backdrop-blur-md ${
                    theme?.badge || "bg-white/10 text-white border-white/20"
                  }`}
                >
                  {theme?.icon ? (
                    <theme.icon size={12} className="text-current shrink-0" />
                  ) : (
                    <Sparkles size={12} className="text-current shrink-0" />
                  )}
                  {currentArticle.category}
                </span>

                <span className="flex items-center gap-1 text-[11px] text-zinc-400 font-medium font-mono">
                  <Clock size={11} />
                  {estimateReadTime(currentArticle.description || currentArticle.title)} min read
                </span>
              </div>

              <h2 className="text-base sm:text-lg md:text-2xl font-bold text-white leading-snug tracking-tight">
                {currentArticle.title}
              </h2>

              {currentArticle.description && (
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-4 md:line-clamp-6">
                  {currentArticle.description}
                </p>
              )}
            </div>

            {/* Bottom Actions and Keyboard hints on desktop */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <a
                  href={currentArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white text-zinc-950 px-4 py-2.5 text-xs sm:text-sm font-semibold hover:bg-zinc-200 active:scale-[0.98] transition-all shadow-md"
                >
                  Read Full Source <ExternalLink size={14} />
                </a>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBookmark(currentArticle.id);
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border backdrop-blur-md active:scale-95 transition-all ${
                    isBookmarked
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                      : "bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:bg-white/10"
                  }`}
                  aria-label="Bookmark"
                >
                  {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                </button>

                <button
                  onClick={handleShare}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 backdrop-blur-md text-zinc-400 hover:text-white hover:bg-white/10 active:scale-95 transition-all relative"
                  aria-label="Share story"
                >
                  {copied ? <Check size={18} className="text-emerald-400" /> : <Share2 size={18} />}
                  {copied && (
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-black whitespace-nowrap">
                      Copied!
                    </span>
                  )}
                </button>
              </div>

              {/* Desktop Keyboard Hints */}
              <div className="hidden md:flex items-center justify-between text-[10px] text-zinc-400 font-mono pt-1">
                <span>
                  Navigate: <kbd className="rounded bg-white/10 px-1 py-0.5 text-zinc-300">←</kbd> <kbd className="rounded bg-white/10 px-1 py-0.5 text-zinc-300">→</kbd>
                </span>
                <span>
                  Pause: <kbd className="rounded bg-white/10 px-1 py-0.5 text-zinc-300">Space</kbd>
                </span>
                <span>
                  Close: <kbd className="rounded bg-white/10 px-1 py-0.5 text-zinc-300">Esc</kbd>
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
