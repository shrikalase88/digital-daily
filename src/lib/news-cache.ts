import { aggregateNews } from "@/lib/feeds";
import { CACHE_TTL, cacheStore } from "@/lib/middleware";
import type { Article } from "@/lib/types";

const ALL_NEWS_CACHE_KEY = "news:all";
let inflightRefresh: Promise<Article[]> | null = null;

export interface NewsCacheResult {
  articles: Article[];
  updatedAt: string;
  cacheState: "HIT" | "STALE_REVALIDATING" | "MISS" | "STALE_ERROR";
  ageSeconds: number;
  hits: number;
}

export function refreshNewsCoalesced(): Promise<Article[]> {
  if (!inflightRefresh) {
    inflightRefresh = aggregateNews()
      .then((articles) => {
        cacheStore.set(ALL_NEWS_CACHE_KEY, {
          data: articles,
          timestamp: Date.now(),
          hits: 0,
        });
        return articles;
      })
      .finally(() => {
        inflightRefresh = null;
      });
  }
  return inflightRefresh;
}

export async function getNewsCached(): Promise<NewsCacheResult> {
  const cached = cacheStore.get(ALL_NEWS_CACHE_KEY);
  const now = Date.now();

  if (cached) {
    const age = now - cached.timestamp;
    const isFresh = age < CACHE_TTL.news;
    const isStaleButRevalidatable = age < CACHE_TTL.news * 2;

    if (isFresh || isStaleButRevalidatable) {
      cached.hits += 1;
      if (!isFresh && !inflightRefresh) {
        void refreshNewsCoalesced().catch(() => {});
      }

      return {
        articles: cached.data as Article[],
        updatedAt: new Date(cached.timestamp).toISOString(),
        cacheState: isFresh ? "HIT" : "STALE_REVALIDATING",
        ageSeconds: Math.floor(age / 1000),
        hits: cached.hits,
      };
    }
  }

  try {
    const articles = await refreshNewsCoalesced();
    const updated = cacheStore.get(ALL_NEWS_CACHE_KEY);
    return {
      articles,
      updatedAt: new Date(updated?.timestamp ?? Date.now()).toISOString(),
      cacheState: "MISS",
      ageSeconds: 0,
      hits: 0,
    };
  } catch (err) {
    if (cached) {
      return {
        articles: cached.data as Article[],
        updatedAt: new Date(cached.timestamp).toISOString(),
        cacheState: "STALE_ERROR",
        ageSeconds: Math.floor((now - cached.timestamp) / 1000),
        hits: cached.hits,
      };
    }
    throw err;
  }
}

export function getStaleNewsIfAny(): NewsCacheResult | null {
  const cached = cacheStore.get(ALL_NEWS_CACHE_KEY);
  if (!cached) return null;
  return {
    articles: cached.data as Article[],
    updatedAt: new Date(cached.timestamp).toISOString(),
    cacheState: "STALE_ERROR",
    ageSeconds: Math.floor((Date.now() - cached.timestamp) / 1000),
    hits: cached.hits,
  };
}
