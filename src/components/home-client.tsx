"use client";

import { useState, useEffect, useTransition, useMemo, useCallback } from "react";
import { Sparkles } from "lucide-react";
import Navbar from "@/components/navbar";
import HeroSection from "@/components/hero-section";
import CategorySection from "@/components/category-section";
import Sidebar from "@/components/sidebar";
import NewsCard from "@/components/news-card";
import Footer from "@/components/footer";
import SearchBar from "@/components/search-bar";
import StoryViewerModal from "@/components/story-viewer-modal";
import PulseDrawer from "@/components/pulse-drawer";
import MobileBottomDock from "@/components/mobile-bottom-dock";
import ViewModeToggle, { type ViewMode } from "@/components/view-mode-toggle";
import { SkeletonHero, SkeletonGrid } from "@/components/skeleton-card";
import { LiveSportsTicker } from "@/components/live-sports-ticker";
import type { Article, Category, Region } from "@/lib/types";
import { CATEGORIES, REGIONS } from "@/lib/types";
import { handleError } from "@/lib/utils";

const FEATURED_COUNT = 4;

const REGION_LABELS: Record<Region, string> = {
  India: "India",
  USA: "US",
  Europe: "Europe",
  Global: "Global",
};

interface HomeClientProps {
  initialArticles: Article[];
  initialUpdatedAt: string | null;
  initialCategory?: Category | null;
}

export default function HomeClient({
  initialArticles,
  initialUpdatedAt,
  initialCategory = null,
}: HomeClientProps) {
  const hasInitial = initialArticles.length > 0;
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [loading, setLoading] = useState(!hasInitial);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | null>(initialCategory);
  const [activeRegion, setActiveRegion] = useState<Region | "All">("All");
  const [, startTransition] = useTransition();
  const [lastUpdated, setLastUpdated] = useState<string | null>(initialUpdatedAt);
  const [searchQuery, setSearchQuery] = useState("");
  const [disabledSources, setDisabledSources] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("bento");

  // Interactive Modal & Drawer States
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [storyInitialCategory, setStoryInitialCategory] = useState<Category | "All">("All");
  const [pulseDrawerOpen, setPulseDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("digital-daily-disabled-sources");
      if (stored) setDisabledSources(JSON.parse(stored));
      const storedView = localStorage.getItem("digital-daily-view-mode");
      if (storedView) setViewMode(storedView as ViewMode);
      const storedRegion = localStorage.getItem("digital-daily-region");
      if (storedRegion) setActiveRegion(storedRegion as Region | "All");
    } catch {
      /* ignore */
    }
  }, []);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem("digital-daily-view-mode", mode);
    } catch {
      /* ignore */
    }
  };

  const handleRegionChange = (region: Region | "All") => {
    setActiveRegion(region);
    try {
      localStorage.setItem("digital-daily-region", region);
    } catch {
      /* ignore */
    }
  };

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch("/api/news");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      startTransition(() => {
        setArticles(data.articles || []);
        setLastUpdated(data.updatedAt || new Date().toISOString());
        setError(null);
        setLoading(false);
      });
    } catch (err) {
      startTransition(() => {
        handleError(err, setError, "Could not load news.");
        setLoading(false);
      });
    }
  }, []);

  useEffect(() => {
    if (!hasInitial) {
      const timer = setTimeout(() => {
        void fetchNews();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [hasInitial, fetchNews]);

  const allSources = useMemo(() => {
    const sourceSet = new Set(articles.map((a) => a.source));
    return Array.from(sourceSet).sort();
  }, [articles]);

  const activeSources = useMemo(
    () => allSources.filter((s) => !disabledSources.includes(s)),
    [allSources, disabledSources]
  );

  const handleSourceToggle = useCallback((source: string) => {
    setDisabledSources((prev) => {
      const next = prev.includes(source)
        ? prev.filter((s) => s !== source)
        : [...prev, source];
      try {
        localStorage.setItem(
          "digital-daily-disabled-sources",
          JSON.stringify(next)
        );
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const searchFiltered = useMemo(() => {
    let result = articles;
    if (disabledSources.length > 0) {
      result = result.filter((a) => !disabledSources.includes(a.source));
    }
    if (activeRegion !== "All") {
      result = result.filter((a) => a.region === activeRegion);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q)
      );
    }
    return result;
  }, [articles, searchQuery, disabledSources, activeRegion]);

  const filtered = useMemo(() => {
    if (!activeCategory) return searchFiltered;
    return searchFiltered.filter((a) => a.category === activeCategory);
  }, [searchFiltered, activeCategory]);

  const featured = useMemo(() => {
    const withImages = searchFiltered.filter((a) => a.imageUrl);
    if (withImages.length >= FEATURED_COUNT)
      return withImages.slice(0, FEATURED_COUNT);
    const without = searchFiltered.filter((a) => !a.imageUrl);
    return [...withImages, ...without].slice(0, FEATURED_COUNT);
  }, [searchFiltered]);

  const topBriefing = useMemo(
    () => searchFiltered.slice(0, 5),
    [searchFiltered]
  );

  // Non-overlapping digest for sidebar ("Also in the News")
  const moreStories = useMemo(
    () => searchFiltered.slice(5, 10),
    [searchFiltered]
  );

  const categorized = useMemo(() => {
    const map: Record<string, Article[]> = {};
    for (const cat of CATEGORIES) map[cat] = [];
    for (const a of searchFiltered) {
      if (map[a.category]) map[a.category].push(a);
    }
    return map;
  }, [searchFiltered]);

  const handleScrollToSearch = () => {
    const searchEl = document.getElementById("main-search-bar");
    if (searchEl) {
      searchEl.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = searchEl.querySelector("input");
      input?.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen pb-mobile-dock">
      <Navbar
        activeCategory={activeCategory}
        lastUpdated={lastUpdated}
        onCategoryChange={(cat) => {
          setActiveCategory(cat);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenPulse={() => setPulseDrawerOpen(true)}
        onOpenStories={() => {
          setStoryInitialCategory(activeCategory ?? "All");
          setStoryModalOpen(true);
        }}
      />

      {/* Quiet Live Utility Strip (Weather, Markets, Sports) */}
      <div className="sticky top-[57px] z-40">
        <LiveSportsTicker onOpenPulse={() => setPulseDrawerOpen(true)} />
      </div>

      <main className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Single Compact Filter & Search Utility Bar */}
        {!loading && (
          <div
            className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            id="main-search-bar"
          >
            {/* Editions (Clean Segmented Text Tabs) */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <button
                onClick={() => handleRegionChange("All")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  activeRegion === "All"
                    ? "bg-[#141413] text-white"
                    : "text-zinc-600 hover:text-[#141413] hover:bg-black/[0.04]"
                }`}
              >
                All Editions
              </button>
              {REGIONS.map((region) => {
                const isActive = activeRegion === region;
                return (
                  <button
                    key={region}
                    onClick={() => handleRegionChange(region)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                      isActive
                        ? "bg-[#141413] text-white"
                        : "text-zinc-600 hover:text-[#141413] hover:bg-black/[0.04]"
                    }`}
                  >
                    {REGION_LABELS[region]}
                  </button>
                );
              })}
            </div>

            {/* Search, Sources & View Switcher */}
            <div className="flex items-center gap-2 flex-1 md:max-w-md justify-end">
              <SearchBar
                onSearch={setSearchQuery}
                sources={allSources}
                activeSources={activeSources}
                onSourceToggle={handleSourceToggle}
              />
              <ViewModeToggle
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
              />
            </div>
          </div>
        )}

        {/* Lead Front Page */}
        {!activeCategory && !loading && searchFiltered.length > 0 && (
          <HeroSection featured={featured} trending={topBriefing} />
        )}

        {/* Active Category Page View */}
        {activeCategory && !loading && (
          <div className="mb-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b border-black/[0.08] pb-4">
              <div className="flex items-baseline gap-3">
                <h1 className="font-[family-name:var(--font-editorial)] text-2xl sm:text-3xl font-bold text-[#141413] tracking-tight">
                  {activeCategory}
                </h1>
                {activeRegion !== "All" && (
                  <span className="text-xs font-medium text-zinc-600">
                    · {REGION_LABELS[activeRegion]} Edition
                  </span>
                )}
              </div>
              <button
                onClick={() => setActiveCategory(null)}
                className="text-xs font-medium text-zinc-600 hover:text-[#141413] transition-colors"
              >
                ← Back to Top Stories
              </button>
            </div>

            {filtered.length === 0 ? (
              <div className="editorial-surface rounded-2xl p-12 text-center">
                <Sparkles size={28} className="mx-auto mb-3 text-zinc-400" />
                <p className="text-sm text-zinc-600">
                  No stories match the current filters.
                </p>
              </div>
            ) : (
              <div
                className={
                  viewMode === "compact"
                    ? "news-compact-grid"
                    : viewMode === "visual"
                    ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                }
              >
                {filtered.map((article, i) => (
                  <NewsCard
                    key={article.id + i}
                    article={article}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div className="space-y-6">
            <SkeletonHero />
            <SkeletonGrid />
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="editorial-surface rounded-2xl p-8 text-center border-rose-700/20">
            <p className="text-sm text-rose-700">{error}</p>
            <button
              onClick={() => {
                setLoading(true);
                void fetchNews();
              }}
              className="mt-4 rounded-lg border border-black/10 bg-[#F7F6F2] px-3.5 py-1.5 text-xs text-[#141413] hover:bg-[#EFECE6] transition-colors"
            >
              Retry News Stream
            </button>
          </div>
        )}

        {/* Category Feeds + Utility Sidebar */}
        {!loading && !error && !activeCategory && searchFiltered.length > 0 && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {CATEGORIES.map((cat) => (
                <CategorySection
                  key={cat}
                  category={cat}
                  articles={categorized[cat] || []}
                  onCategoryChange={setActiveCategory}
                  viewMode={viewMode}
                />
              ))}
            </div>

            <div className="lg:col-span-4">
              <Sidebar moreStories={moreStories} />
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* 60s Briefing Modal */}
      <StoryViewerModal
        isOpen={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        articles={searchFiltered}
        initialCategory={storyInitialCategory}
      />

      {/* Live Pulse Drawer (Markets, Weather & Sports) */}
      <PulseDrawer
        isOpen={pulseDrawerOpen}
        onClose={() => setPulseDrawerOpen(false)}
      />

      {/* Mobile Bottom Dock */}
      <MobileBottomDock
        onOpenStories={() => {
          setStoryInitialCategory(activeCategory ?? "All");
          setStoryModalOpen(true);
        }}
        onOpenPulse={() => setPulseDrawerOpen(true)}
        onOpenSearch={handleScrollToSearch}
      />
    </div>
  );
}
