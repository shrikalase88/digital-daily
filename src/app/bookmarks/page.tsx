"use client";

import { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import { Bookmark, Sparkles, ArrowLeft } from "lucide-react";
import NewsCard from "@/components/news-card";
import { useBookmarks } from "@/hooks/use-bookmarks";
import type { Article } from "@/lib/types";

export default function BookmarksPage() {
  const { bookmarks: bookmarkIds } = useBookmarks();
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [fetched, setFetched] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (bookmarkIds.length === 0 || fetched) return;

    let cancelled = false;
    fetch("/api/news")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        startTransition(() => {
          setAllArticles(data.articles || []);
          setFetched(true);
        });
      })
      .catch(() => {
        if (!cancelled) {
          startTransition(() => setFetched(true));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bookmarkIds.length, fetched]);

  const loading = bookmarkIds.length > 0 && !fetched;

  const [folder, setFolder] = useState<string>("All");
  const savedArticles = useMemo(() => {
    let archive: Article[] = [];
    try { archive = JSON.parse(localStorage.getItem("digital-daily-archive") || "[]"); } catch { /* ignore */ }
    const byId = new Map([...archive, ...allArticles].map((a) => [a.id, a]));
    return bookmarkIds.map((id) => byId.get(id)).filter(Boolean) as Article[];
  }, [allArticles, bookmarkIds]);
  const articles = folder === "All" ? savedArticles : savedArticles.filter((a) => a.category === folder);
  const exportSaved = () => {
    const blob = new Blob([JSON.stringify(savedArticles, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "digital-daily-saved.json"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen bg-[#F7F6F2] pb-mobile-dock">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-xl editorial-surface text-zinc-600 hover:text-[#141413] transition-colors"
              aria-label="Back to home"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="font-[family-name:var(--font-editorial)] text-xl sm:text-2xl font-bold text-[#141413] tracking-tight flex items-center gap-2">
                <Bookmark size={18} className="text-[#141413]" />
                Saved Stories
              </h1>
              <p className="text-xs text-zinc-500">
                {bookmarkIds.length} {bookmarkIds.length === 1 ? "story" : "stories"} saved
              </p>
            </div>
          </div>
        </div>

        {loading && bookmarkIds.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="editorial-surface h-64 animate-pulse rounded-2xl" />
            ))}
          </div>
        )}

        {bookmarkIds.length === 0 && (
          <div className="editorial-surface rounded-2xl p-12 text-center max-w-md mx-auto my-12">
            <Bookmark size={32} className="mx-auto mb-3 text-zinc-400" />
            <h3 className="text-base font-semibold text-[#141413] mb-1">No saved stories</h3>
            <p className="text-xs text-zinc-600 mb-5">
              Tap the bookmark icon on any story to save it here.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-[#141413] text-white text-xs font-semibold px-4 py-2 hover:bg-zinc-800 transition-colors"
            >
              Browse Top Stories
            </Link>
          </div>
        )}

        {!loading && bookmarkIds.length > 0 && articles.length === 0 && (
          <div className="editorial-surface rounded-2xl p-12 text-center max-w-md mx-auto my-12">
            <Sparkles size={28} className="mx-auto mb-3 text-zinc-400" />
            <p className="text-sm text-zinc-600">
              Saved articles are not in today&apos;s feed or your on-device archive yet. Open the home feed once to rebuild the archive.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-lg border border-black/10 bg-[#EFECE6] px-4 py-2 text-xs text-[#141413] hover:bg-black/10 transition-colors"
            >
              Back to News
            </Link>
          </div>
        )}

        {savedArticles.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
            {["All", "Politics & World", "Technology", "Finance & Corporate", "Sports"].map((f) => (
              <button key={f} onClick={() => setFolder(f)} aria-pressed={folder===f} className={`rounded-full px-3 py-1.5 ${folder===f?"bg-[#141413] text-white":"border border-black/10 bg-white"}`}>{f}</button>
            ))}
            <button onClick={exportSaved} className="rounded-full border border-black/10 bg-white px-3 py-1.5">Export saved (JSON)</button>
            <span className="text-zinc-500">Folders = sections · stored on this device; use sync code on home to move devices</span>
          </div>
        )}
        {!loading && articles.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {articles.map((article, i) => (
              <NewsCard key={article.id + i} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
