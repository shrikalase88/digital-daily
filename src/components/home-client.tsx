"use client";

import { useState, useEffect, useTransition, useMemo, useCallback } from "react";
import { Newspaper, ArrowRight } from "lucide-react";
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
import { SkeletonHero, SkeletonGrid } from "@/components/skeleton-card";
import { LiveSportsTicker } from "@/components/live-sports-ticker";
import type { Article, Category, Region } from "@/lib/types";
import { CATEGORIES, REGIONS } from "@/lib/types";
import { handleError } from "@/lib/utils";
import ForYou from "@/components/for-you";
import SponsorSlot from "@/components/sponsor-slot";
import PullToRefresh from "@/components/pull-to-refresh";
import RetryScreen from "@/components/retry-screen";
import { parseHomeState, buildHomeUrl, type CategoryPill } from "@/lib/navigation";
import { refreshPulseAll } from "@/hooks/use-live-pulse";
import { isQualityStory } from "@/lib/classify";

const FEATURED_COUNT = 4;

const REGION_LABELS: Record<Region, string> = {
  India: "India",
  USA: "US",
  Europe: "Europe",
  Global: "Global",
};

const CATEGORY_PILLS: { id: CategoryPill; label: string }[] = [
  { id: "All", label: "All" },
  { id: "Technology", label: "Tech" },
  { id: "Politics & World", label: "Politics & World" },
  { id: "Finance & Corporate", label: "Finance" },
  { id: "Markets", label: "Markets" },
  { id: "Sports", label: "Sports" },
];
const MARKET_RE = /\b(nifty|sensex|stock|stocks|share|shares|market|markets|index|indices|ipo|earnings|investor|trading|rupee|dollar|gold|crude|bitcoin|crypto|bond|yield|sebi|rbi|bank|banking)\b/i;
const isMarketStory = (a: Article) =>
  a.category === "Finance & Corporate" &&
  (MARKET_RE.test(`${a.title} ${a.description}`) || /seeking alpha|marketwatch/i.test(a.source));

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
  const [activePill, setActivePill] = useState<CategoryPill>(initialCategory ?? "All");
  const activeCategory: Category | null = activePill === "All" || activePill === "Markets" ? null : activePill;
  const [activeRegion, setActiveRegion] = useState<Region | "All">("All");
  const [, startTransition] = useTransition(); const reduceMotion=useReducedMotion();
  const [lastUpdated, setLastUpdated] = useState<string | null>(initialUpdatedAt);
  const [searchQuery, setSearchQuery] = useState("");

  // Interactive Modal & Drawer States
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [storyInitialCategory, setStoryInitialCategory] = useState<Category | "All">("All");
  const [pulseDrawerOpen, setPulseDrawerOpen] = useState(false);

  // History: pill/edition changes push a real entry so browser Back/Forward
  // (and Back-to-news) restore category, edition, search and scroll.
  const syncingFromHistory = useMemo(() => ({ current: false }), []);
  const pushHomeState = useCallback((pill: CategoryPill, region: Region | "All", q: string) => {
    window.history.pushState(null, "", buildHomeUrl({ pill, region, q }));
  }, []);

  useEffect(() => {
    // Initial state comes from the URL (shared links, Back/Forward landing).
    const s = parseHomeState(window.location.search);
    if (s.pill !== "All" || s.region !== "All" || s.q) {
      syncingFromHistory.current = true;
      setActivePill(s.pill); setActiveRegion(s.region); setSearchQuery(s.q);
    } else {
      try {
        const storedRegion = localStorage.getItem("digital-daily-region");
        if (storedRegion) setActiveRegion(storedRegion as Region | "All");
      } catch { /* ignore */ }
    }
    const onPop = () => {
      const s2 = parseHomeState(window.location.search);
      syncingFromHistory.current = true;
      setActivePill(s2.pill); setActiveRegion(s2.region); setSearchQuery(s2.q);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Search typing replaces (no history spam); pill/edition push.
  useEffect(() => {
    if (syncingFromHistory.current) { syncingFromHistory.current = false; return; }
    const id = setTimeout(() => {
      window.history.replaceState(null, "", buildHomeUrl({ pill: activePill, region: activeRegion, q: searchQuery }));
    }, 400);
    return () => clearTimeout(id);
  }, [searchQuery, activePill, activeRegion, syncingFromHistory]);

  const handlePillChange = useCallback((pill: CategoryPill) => {
    setActivePill(pill);
    pushHomeState(pill, activeRegion, searchQuery);
  }, [activeRegion, searchQuery, pushHomeState]);

  const handleRegionChange = (region: Region | "All") => {
    setActiveRegion(region);
    pushHomeState(activePill, region, searchQuery);
    try { localStorage.setItem("digital-daily-region", region); } catch { /* ignore */ }
  };

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch("/api/news", { signal: AbortSignal.timeout(12000) });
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
        handleError(err, setError, navigator.onLine ? "News service timed out. Please retry." : "You are offline. Check connection and retry.");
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
  }, [articles, archive, searchQuery, activeRegion]);

  const filtered = useMemo(() => {
    const base = activePill === "All" ? searchFiltered
      : activePill === "Markets" ? searchFiltered.filter(isMarketStory)
      : searchFiltered.filter((a) => a.category === activePill);
    return [...base].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }, [searchFiltered, activePill]);

  const featured = useMemo(() => {
    const quality = searchFiltered.filter(isQualityStory);
    const withImages = quality.filter((a) => a.imageUrl);
    if (withImages.length >= FEATURED_COUNT)
      return withImages.slice(0, FEATURED_COUNT);
    const without = quality.filter((a) => !a.imageUrl);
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
    return sortedFiltered.filter((a) => !used.has(a.id) && isQualityStory(a)).slice(0, 5);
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
          handlePillChange(cat ?? "All");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenPulse={() => setPulseDrawerOpen(true)}
        onOpenStories={() => {
          setStoryInitialCategory(activeCategory ?? "All");
          setStoryModalOpen(true);
        }}
      />

      {/* Quiet Live Utility Strip (Weather, Markets, Sports) */}
      <div className="sticky top-16 z-40">
        <LiveSportsTicker onOpenPulse={() => setPulseDrawerOpen(true)} />
      </div>

      <PullToRefresh onRefresh={async () => { await Promise.allSettled([fetchNews(), refreshPulseAll(null)]); }}>
      <main className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 py-6 min-[390px]:px-4 sm:px-6 lg:px-8">
        {/* Single Compact Filter & Search Utility Bar */}
        {!loading && (
          <div
            className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            id="main-search-bar"
          >
            {/* Editions (Clean Segmented Text Tabs) */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-black/[0.08] bg-[#f5f5f7] p-1">
              <button
                onClick={() => handleRegionChange("All")}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                  activeRegion === "All"
                    ? "dd-pill-active bg-white text-[#1d1d1f] shadow-sm"
                    : "text-zinc-600 hover:text-[#1d1d1f] hover:bg-black/[0.04]"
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
                    className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors shrink-0 ${
                      isActive
                        ? "dd-pill-active bg-[#1d1d1f] text-white"
                        : "text-zinc-600 hover:text-[#1d1d1f] hover:bg-black/[0.04]"
                    }`}
                  >
                    {REGION_LABELS[region]}
                  </button>
                );
              })}
            </div>

            {/* Search */}
            <div className="flex-1 md:max-w-md">
              <SearchBar value={searchQuery} onSearch={setSearchQuery} />
            </div>
          </div>
        )}
        {!loading && (
          <nav aria-label="News categories" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar min-[390px]:-mx-4 min-[390px]:px-4 sm:mx-0 sm:px-0">
            {CATEGORY_PILLS.map((pill) => {
              const isActive = activePill === pill.id;
              return (
                <button key={pill.id} type="button" aria-pressed={isActive}
                  onClick={() => handlePillChange(pill.id)}
                  className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${isActive ? "dd-pill-active border-[#1d1d1f] bg-[#1d1d1f] text-white shadow-sm" : "dd-pill border-black/[0.1] bg-white/70 text-zinc-700 hover:text-[#1d1d1f]"}`}>
                  {pill.label}
                </button>
              );
            })}
          </nav>
        )}

        {!loading && activePill === "All" && !searchQuery.trim() && (
          <section className="mb-8 flex flex-col gap-4 border-y border-black/[0.08] py-6 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.12em] text-zinc-500">Daily briefing</p><h1 className="mt-1 font-[family-name:var(--font-editorial)] text-2xl font-bold tracking-[-.02em] text-[#1d1d1f]">India and the world, clearly.</h1><p className="mt-1 max-w-xl text-sm leading-relaxed text-zinc-600">Curated headlines with source and publish time on every story.</p></div><a href="/pricing" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-[#0066cc] hover:underline">Pro waitlist <ArrowRight size={14}/></a></section>
        )}
                {!loading && searchQuery.trim() && (
          <p className="mb-4 text-xs text-zinc-600">{searchFiltered.length} result{searchFiltered.length === 1 ? "" : "s"} for “{searchQuery.trim()}” in today&apos;s feed + your on-device archive{activeRegion !== "All" ? ` (${REGION_LABELS[activeRegion]} edition)` : ""}.</p>
        )}
        {!loading && searchQuery.trim() && searchFiltered.length === 0 && (
          <div className="editorial-surface rounded-2xl p-12 text-center mb-8">
            <p className="text-sm font-medium text-[#1d1d1f]">No stories match “{searchQuery.trim()}”</p>
            <p className="mt-1 text-xs text-zinc-600">Search covers today&apos;s feed plus your on-device archive. Try a shorter term, or clear search / switch to All Editions.</p>
            <button onClick={() => { setSearchQuery(""); handleRegionChange("All"); }} className="mt-4 rounded-lg border border-black/10 bg-white px-4 py-2 text-xs">Clear search</button>
          </div>
        )}
        {!loading && activeRegion !== "All" && !searchQuery.trim() && searchFiltered.length > 0 && (
          <p className="mb-4 text-xs text-zinc-600">{REGION_LABELS[activeRegion]} edition: {searchFiltered.length} stories currently available. Sections with no stories in this edition are marked below — All Editions shows the full feed.</p>
        )}

        {/* Lead Front Page */}
        {activePill === "All" && !loading && searchFiltered.length > 0 && (
          <HeroSection featured={featured} trending={topBriefing} />
        )}
        {!loading && activePill === "All" && !searchQuery.trim() && <ForYou articles={searchFiltered} />}

        {/* Active Category Page View */}
        {activePill !== "All" && !loading && (
          <motion.div data-pastel={activePill === "Markets" ? "markets" : activePill === "Technology" ? "technology" : activePill === "Sports" ? "sports" : activePill === "Finance & Corporate" ? "finance-corporate" : "politics-world"} key={activePill} initial={reduceMotion?false:{opacity:0}} animate={{opacity:1}} transition={{duration:.2}} className="mb-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-black/[0.08] pb-4">
              <div className="flex items-baseline gap-4">
                <h1 className="font-[family-name:var(--font-editorial)] text-2xl sm:text-3xl font-bold text-[#1d1d1f] tracking-tight">
                  {CATEGORY_PILLS.find((p) => p.id === activePill)?.label ?? activePill}
                </h1>
                {activeRegion !== "All" && (
                  <span className="text-xs font-medium text-zinc-600">
                    · {REGION_LABELS[activeRegion]} Edition
                  </span>
                )}
              </div>
              <button
                onClick={() => handlePillChange("All")}
                className="text-xs font-medium text-zinc-600 hover:text-[#1d1d1f] transition-colors"
              >
                ← Back to Top Stories
              </button>
            </div>

            {filtered.length === 0 ? (
              <div className="editorial-surface rounded-2xl p-12 text-center">
                <Newspaper size={28} className="mx-auto mb-4 text-zinc-400" />
                <p className="text-sm text-zinc-600">
                  No stories match the current filters.
                </p>
              </div>
            ) : (
              <div
className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filtered.map((article, i) => (
                  <NewsCard
                    key={article.id + i}
                    article={article}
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

        {error && articles.length === 0 && <RetryScreen message={error} onRetry={() => { setLoading(true); void fetchNews(); }} />}
        {error && articles.length > 0 && <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-600/30 bg-amber-50 p-4 text-sm text-amber-900"><span>Showing saved feed — refresh failed.</span><button onClick={() => void fetchNews()} className="min-h-11 rounded-full bg-[#1d1d1f] px-4 font-semibold text-white">Retry</button></div>}
        {/* Category Feeds + Utility Sidebar */}
        {!loading && activePill === "All" && searchFiltered.length > 0 && (
          <div className="grid w-full max-w-full grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12">
            <div className="min-w-0 max-w-full lg:col-span-8">
              {CATEGORIES.map((cat) => (
                <CategorySection
                  key={cat}
                  category={cat}
                  articles={categorized[cat] || []}
                  onCategoryChange={(cat) => handlePillChange(cat ?? "All")}
                />
              ))}
            </div>

            <div className="min-w-0 max-w-full lg:col-span-4">
              <Sidebar moreStories={moreStories} />
            </div>
          </div>
        )}
        {!loading && activePill === "All" && !searchQuery.trim() && searchFiltered.length > 0 && <SponsorSlot />}
      </main>
      </PullToRefresh>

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
