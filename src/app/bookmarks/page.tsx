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

  const articles = useMemo(
    () => allArticles.filter((a) => bookmarkIds.includes(a.id)),
    [allArticles, bookmarkIds]
  );

  return (
    <div className="relative min-h-screen bg-[#09090b] pb-mobile-dock">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-full ios-glass text-zinc-300 hover:text-white transition-colors"
              aria-label="Back to home"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                <Bookmark size={20} className="text-amber-400" />
                Saved Bookmarks
              </h1>
              <p className="text-xs text-zinc-400">
                {bookmarkIds.length} {bookmarkIds.length === 1 ? "story" : "stories"} saved for quick access
              </p>
            </div>
          </div>
        </div>

        {loading && bookmarkIds.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="ios-glass-elevated h-64 animate-pulse rounded-3xl" />
            ))}
          </div>
        )}

        {bookmarkIds.length === 0 && (
          <div className="ios-glass-elevated rounded-3xl p-16 text-center border border-white/10 max-w-md mx-auto my-12">
            <Bookmark size={36} className="mx-auto mb-3 text-amber-400/50" />
            <h3 className="text-base font-bold text-white mb-1">No bookmarks yet</h3>
            <p className="text-xs text-zinc-400 mb-5">
              Tap the bookmark icon on any story to save it here for quick access.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 ios-pill ios-pill-active text-xs font-semibold px-5 py-2"
            >
              Browse Live Feed
            </Link>
          </div>
        )}

        {!loading && bookmarkIds.length > 0 && articles.length === 0 && (
          <div className="ios-glass rounded-3xl p-12 text-center border border-white/10 max-w-md mx-auto my-12">
            <Sparkles size={32} className="mx-auto mb-3 text-zinc-500" />
            <p className="text-sm text-zinc-400">
              Some saved articles have expired or are no longer in the active stream.
            </p>
            <Link href="/" className="mt-4 inline-block ios-pill ios-pill-inactive text-xs">
              Back to News
            </Link>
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
