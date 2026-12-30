"use client";

import { useState, useEffect, useTransition, useMemo, useCallback } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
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
import ForYou from "@/components/for-you";
import SponsorSlot from "@/components/sponsor-slot";
import { FEED_SOURCES } from "@/lib/sources";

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
  const [, startTransition] = useTransition(); const reduceMotion=useReducedMotion();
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

  useEffect(() => {
    const p = new URLSearchParams();
    if (activeCategory) p.set("category", activeCategory);
    if (activeRegion !== "All") p.set("edition", activeRegion);
    if (searchQuery.trim()) p.set("q", searchQuery.trim());
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `/?${qs}` : "/");
  }, [activeCategory, activeRegion, searchQuery]);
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

  const allSources = useMemo(() => Array.from(new Set([...FEED_SOURCES, ...articles.map((a) => a.source)])).sort(), [articles]);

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

  const [archive, setArchive] = useState<Article[]>([]);
  useEffect(() => {
    try {
      const prev: Article[] = JSON.parse(localStorage.getItem("digital-daily-archive") || "[]");
      const byId = new Map([...prev, ...articles].map((a) => [a.id, a]));
      const merged = Array.from(byId.values()).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,500);
      localStorage.setItem("digital-daily-archive", JSON.stringify(merged));
      setArchive(merged);
    } catch { /* ignore */ }
  }, [articles]);
  const searchFiltered = useMemo(() => {
    let result = searchQuery.trim() ? Array.from(new Map([...articles, ...archive].map(a=>[a.id,a])).values()) : articles;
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
  }, [articles, archive, searchQuery, disabledSources, activeRegion]);

  const filtered = useMemo(() => {
    const base = !activeCategory ? searchFiltered : searchFiltered.filter((a) => a.category === activeCategory);
    return [...base].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }, [searchFiltered, activeCategory]);

  const featured = useMemo(() => {
    const withImages = searchFiltered.filter((a) => a.imageUrl);
    if (withImages.length >= FEATURED_COUNT)
      return withImages.slice(0, FEATURED_COUNT);
    const without = searchFiltered.filter((a) => !a.imageUrl);
    return [...withImages, ...without].slice(0, FEATURED_COUNT);
  }, [searchFiltered]);

  const sortedFiltered = useMemo(
    () => [...searchFiltered].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    [searchFiltered]
  );

  // Top Briefing: exclude lead/featured, cap 2 per category so it is not all Markets
  const topBriefing = useMemo(() => {
    const used = new Set(featured.map((a) => a.id));
    const perCat: Record<string, number> = {};
    const picked: Article[] = [];
    for (const a of sortedFiltered) {
      if (used.has(a.id) || (perCat[a.category] ?? 0) >= 2) continue;
      picked.push(a); perCat[a.category] = (perCat[a.category] ?? 0) + 1;
      if (picked.length >= 5) break;
    }
    if (picked.length < 5) {
      for (const a of sortedFiltered) {
        if (used.has(a.id) || picked.some((p) => p.id === a.id)) continue;
        picked.push(a); if (picked.length >= 5) break;
      }
    }
    return picked;
  }, [sortedFiltered, featured]);

  const moreStories = useMemo(() => {
    const used = new Set([...featured, ...topBriefing].map((a) => a.id));
    return sortedFiltered.filter((a) => !used.has(a.id)).slice(0, 5);
  }, [sortedFiltered, featured, topBriefing]);

  // Category sections exclude stories already shown above; fall back to
  // category stories (minus lead) if exclusion would empty a thin edition.
  const categorized = useMemo(() => {
    const used = new Set([...featured, ...topBriefing, ...moreStories].map((a) => a.id));
    const map: Record<string, Article[]> = {};
    for (const cat of CATEGORIES) {
      const all = sortedFiltered.filter((a) => a.category === cat);
      const fresh = all.filter((a) => !used.has(a.id));
      map[cat] = fresh.length >= 2 ? fresh : all.filter((a) => a.id !== featured[0]?.id);
    }
    return map;
  }, [sortedFiltered, featured, topBriefing, moreStories]);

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
      <div className="sticky top-14 z-40">
        <LiveSportsTicker onOpenPulse={() => setPulseDrawerOpen(true)} />
      </div>

      <main className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-3 py-5 min-[390px]:px-4 sm:px-6 lg:px-8">
        {/* Single Compact Filter & Search Utility Bar */}
        {!loading && (
          <div
            className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            id="main-search-bar"
          >
            {/* Editions (Clean Segmented Text Tabs) */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-black/[0.08] bg-white/70 p-1 backdrop-blur-xl">
              <button
                onClick={() => handleRegionChange("All")}
                className={`relative px-3.5 py-2 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                  activeRegion === "All"
                    ? "bg-zinc-950 text-white shadow-lg"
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
                    className={`relative px-3.5 py-2 rounded-full text-xs font-semibold transition-colors shrink-0 ${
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
                value={searchQuery}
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

        {!loading && !activeCategory && !searchQuery.trim() && (
          <section className="dd-rise relative mb-6 overflow-hidden rounded-[28px] bg-zinc-950 p-6 text-white shadow-2xl shadow-zinc-950/20 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[.2em] text-cyan-300">Your smart briefing</p><h1 className="font-[family-name:var(--font-editorial)] text-2xl sm:text-3xl font-bold leading-tight">India + world, in a 5-minute daily briefing</h1>
              <p className="text-sm text-zinc-300 mt-2 max-w-xl">Curated headlines with source and publish time on every story. Free today — Pro waitlist for alerts, audio and cross-device saved stories.</p>
            </div>
            <a href="/pricing" className="dd-on-dark dd-touch inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition hover:gap-2.5">Join Pro waitlist <ArrowRight size={14}/></a>
          </section>
        )}
                {!loading && searchQuery.trim() && (
          <p className="mb-4 text-xs text-zinc-600">{searchFiltered.length} result{searchFiltered.length === 1 ? "" : "s"} for “{searchQuery.trim()}” in today&apos;s feed + your on-device archive{activeRegion !== "All" ? ` (${REGION_LABELS[activeRegion]} edition)` : ""}.</p>
        )}
        {!loading && searchQuery.trim() && searchFiltered.length === 0 && (
          <div className="editorial-surface rounded-2xl p-10 text-center mb-8">
            <p className="text-sm font-medium text-[#141413]">No stories match “{searchQuery.trim()}”</p>
            <p className="mt-1 text-xs text-zinc-600">Search covers today&apos;s feed plus your on-device archive. Try a shorter term, or clear search / switch to All Editions.</p>
            <button onClick={() => { setSearchQuery(""); handleRegionChange("All"); }} className="mt-4 rounded-lg border border-black/10 bg-white px-3.5 py-1.5 text-xs">Clear search</button>
          </div>
        )}
        {!loading && activeRegion !== "All" && !searchQuery.trim() && searchFiltered.length > 0 && (
          <p className="mb-4 text-xs text-zinc-600">{REGION_LABELS[activeRegion]} edition: {searchFiltered.length} stories currently available. Sections with no stories in this edition are marked below — All Editions shows the full feed.</p>
        )}

        {/* Lead Front Page */}
        {!activeCategory && !loading && searchFiltered.length > 0 && (
          <HeroSection featured={featured} trending={topBriefing} />
        )}
        {!loading && !activeCategory && !searchQuery.trim() && <><ForYou articles={searchFiltered} /><SponsorSlot /></>}

        {/* Active Category Page View */}
        {activeCategory && !loading && (
          <motion.div key={activeCategory} initial={reduceMotion?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.45,ease:[.22,1,.36,1]}} className="mb-8">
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
          </motion.div>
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
