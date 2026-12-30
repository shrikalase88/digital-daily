"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Newspaper, Play, Activity, Search, Bookmark } from "lucide-react";
import { useBookmarks } from "@/hooks/use-bookmarks";

interface MobileBottomDockProps {
  onOpenStories: () => void;
  onOpenPulse: () => void;
  onOpenSearch: () => void;
}

export default function MobileBottomDock({
  onOpenStories,
  onOpenPulse,
  onOpenSearch,
}: MobileBottomDockProps) {
  const pathname = usePathname();
  const { bookmarks } = useBookmarks();
  const isBookmarksPage = pathname === "/bookmarks";
  const isHomePage = pathname === "/";

  return (
    <div className="fixed bottom-3 inset-x-0 z-50 flex justify-center px-4 pointer-events-none md:hidden">
      <nav
        aria-label="Mobile navigation"
        className="editorial-dock-blur pointer-events-auto flex items-center justify-between gap-1 rounded-[26px] px-2 py-2 max-w-sm w-full"
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center flex-1 min-h-11 py-1 rounded-2xl transition-all active:scale-95 ${
            isHomePage ? "bg-zinc-950 text-white font-semibold shadow-lg" : "text-zinc-500 hover:text-[#141413]"
          }`}
        >
          <Newspaper size={18} />
          <span className="text-[10px] tracking-tight mt-0.5">Feed</span>
        </Link>

        <button
          onClick={onOpenStories}
          className="flex flex-col items-center justify-center flex-1 min-h-11 py-1 rounded-2xl text-zinc-500 active:scale-95 hover:text-[#141413] transition-colors"
        >
          <Play size={18} />
          <span className="text-[10px] tracking-tight mt-0.5">Briefing</span>
        </button>

        <button
          onClick={onOpenPulse}
          className="flex flex-col items-center justify-center flex-1 min-h-11 py-1 rounded-2xl text-zinc-500 active:scale-95 hover:text-[#141413] transition-colors"
        >
          <Activity size={18} />
          <span className="text-[10px] tracking-tight mt-0.5">Pulse</span>
        </button>

        <button
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center flex-1 min-h-11 py-1 rounded-2xl text-zinc-500 active:scale-95 hover:text-[#141413] transition-colors"
        >
          <Search size={18} />
          <span className="text-[10px] tracking-tight mt-0.5">Search</span>
        </button>

        <Link
          href="/bookmarks"
          className={`relative flex flex-col items-center justify-center flex-1 min-h-11 py-1 rounded-2xl transition-all active:scale-95 ${
            isBookmarksPage ? "bg-zinc-950 text-white font-semibold shadow-lg" : "text-zinc-500 hover:text-[#141413]"
          }`}
        >
          <div className="relative">
            <Bookmark size={18} />
            {bookmarks.length > 0 && (
              <span className="absolute -top-1 -right-2 flex h-3.5 min-w-3.5 px-1 items-center justify-center rounded-full bg-[#141413] text-[9px] font-bold text-white font-mono">
                {bookmarks.length > 9 ? "9+" : bookmarks.length}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">Saved</span>
        </Link>
      </nav>
    </div>
  );
}
