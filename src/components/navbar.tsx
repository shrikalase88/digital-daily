"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Bookmark, Play, Menu, X } from "lucide-react";
import { CATEGORIES } from "@/lib/types";
import type { Category } from "@/lib/types";
import { getCategoryTheme } from "@/lib/themes";
import { timeAgo, useIsMounted } from "@/lib/utils";
import { useBookmarks } from "@/hooks/use-bookmarks";
import CategoryPillList from "./CategoryPillList";
import ThemeToggle from "./theme-toggle";

interface NavbarProps {
  activeCategory?: Category | null;
  onCategoryChange?: (cat: Category | null) => void;
  lastUpdated?: string | null;
  onOpenPulse?: () => void;
  onOpenStories?: () => void;
}

export default function Navbar({
  activeCategory,
  onCategoryChange,
  lastUpdated,
  onOpenStories,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const mounted = useIsMounted();
  const { bookmarks } = useBookmarks();

  const todayLabel = mounted
    ? new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <header className="sticky top-0 z-50 editorial-header-blur border-b border-black/[0.08]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-14 items-center justify-between gap-2 sm:gap-4">
          {/* Masthead Brand */}
          <Link
            href="/"
            onClick={() => onCategoryChange?.(null)}
            className="flex flex-shrink-0 items-baseline gap-2.5 group"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-violet-700 via-fuchsia-600 to-cyan-600 font-[family-name:var(--font-editorial)] text-lg font-black text-white shadow-lg shadow-violet-600/25">D</span><span className="font-[family-name:var(--font-editorial)] text-lg min-[390px]:text-xl sm:text-[22px] whitespace-nowrap font-bold tracking-tight text-[#141413]">Digital <span className="dd-gradient-text">Daily</span></span>
            {todayLabel && (
              <span className="hidden sm:inline text-[11px] font-medium text-zinc-500">
                {todayLabel}
              </span>
            )}
          </Link>

          {/* Primary Editorial Navigation */}
          <nav
            className="hidden items-center gap-1 lg:flex"
            role="tablist"
            aria-label="News categories"
          >
            <button
              role="tab"
              aria-selected={activeCategory === null}
              onClick={() => onCategoryChange?.(null)}
              className={`relative px-3 py-1.5 text-[13px] font-medium transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]/30 ${
                !activeCategory
                  ? "text-[#141413] font-semibold"
                  : "text-zinc-600 hover:text-[#141413]"
              }`}
            >
              <span>Top Stories</span>
              {!activeCategory && (
                <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-[11px] h-[3px] rounded-full bg-gradient-to-r from-violet-700 to-cyan-600" />
              )}
            </button>
            <CategoryPillList
              activeCategory={activeCategory}
              onCategoryChange={onCategoryChange}
            />
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {lastUpdated && (
              <span className="hidden xl:inline text-[11px] font-mono text-zinc-500 tabular-nums">
                Updated {mounted ? timeAgo(lastUpdated) : "now"}
              </span>
            )}

            {onOpenStories && (
              <button
                onClick={onOpenStories}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#EFECE6] transition-colors active:scale-[0.98]"
              >
                <Play size={11} className="fill-current" />
                <span>Briefing</span>
              </button>
            )}

            <Link href="/pricing" className="hidden sm:inline-flex min-h-11 items-center rounded-lg bg-[#141413] px-3 text-xs font-medium text-white">Pro waitlist</Link>
            <Link
              href="/bookmarks"
              className="relative flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-[#EFECE6] hover:text-[#141413] transition-colors"
              aria-label="Saved bookmarks"
            >
              <Bookmark size={14} />
              <span className="hidden sm:inline">Saved</span>
              {mounted && bookmarks.length > 0 && (
                <span className="rounded bg-[#141413] px-1.5 py-0.2 font-mono text-[10px] font-semibold text-white tabular-nums">
                  {bookmarks.length}
                </span>
              )}
            </Link>

            <button
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-black/[0.1] bg-white text-zinc-700 hover:text-[#141413] lg:hidden"
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="border-t border-black/[0.08] bg-white px-4 py-3 lg:hidden shadow-md"
          >
            <div className="space-y-1">
              <button
                onClick={() => {
                  onCategoryChange?.(null);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  !activeCategory
                    ? "bg-[#EFECE6] text-[#141413] font-semibold"
                    : "text-zinc-600 hover:bg-[#F7F6F2] hover:text-[#141413]"
                }`}
              >
                <span>Top Stories</span>
              </button>
              {CATEGORIES.map((cat) => {
                const theme = getCategoryTheme(cat);
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      onCategoryChange?.(cat);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#EFECE6] text-[#141413] font-semibold"
                        : "text-zinc-600 hover:bg-[#F7F6F2] hover:text-[#141413]"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className={`text-[11px] font-semibold ${theme.accentText}`}>
                      {theme.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
