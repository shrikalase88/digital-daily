import { NextRequest, NextResponse } from "next/server";
import { getNewsCached, getStaleNewsIfAny } from "@/lib/news-cache";
import {
  RATE_LIMIT,
  CACHE_TTL,
  getClientIP,
  checkRateLimit,
} from "@/lib/middleware";
import type { Article, Category } from "@/lib/types";

function filterByCategory(articles: Article[], category: Category | null): Article[] {
  return category ? articles.filter((a) => a.category === category) : articles;
}

export async function GET(request: NextRequest) {
  try {
    const clientIP = getClientIP(request);
    const rateLimit = checkRateLimit(clientIP);

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as Category | null;

    const headers = {
      "X-RateLimit-Limit": RATE_LIMIT.maxRequests.toString(),
      "X-RateLimit-Remaining": rateLimit.remaining.toString(),
      "X-RateLimit-Reset": Math.ceil(rateLimit.resetTime / 1000).toString(),
    };

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            ...headers,
            "Retry-After": Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const result = await getNewsCached();
    const filteredArticles = filterByCategory(result.articles, category);
    const isFreshOrMiss = result.cacheState === "HIT" || result.cacheState === "MISS";

    return NextResponse.json(
      {
        articles: filteredArticles,
        category,
        updatedAt: result.updatedAt,
        stale: result.cacheState === "STALE_ERROR",
      },
      {
        headers: {
          ...headers,
          "Cache-Control": isFreshOrMiss
            ? `public, s-maxage=${CACHE_TTL.news / 1000}, stale-while-revalidate=${CACHE_TTL.news / 1000}`
            : "public, s-maxage=0, stale-while-revalidate=300",
          "X-Cache": result.cacheState,
          "X-Cache-Age": result.ageSeconds.toString(),
          "X-Cache-Hits": result.hits.toString(),
        },
      }
    );
  } catch (error) {
    console.error("News API error:", error);

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as Category | null;
    const stale = getStaleNewsIfAny();

    if (stale) {
      return NextResponse.json(
        { articles: filterByCategory(stale.articles, category), category, stale: true },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
            "X-Cache": "STALE_ERROR",
          },
        }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch news" },
      { status: 500 }
    );
  }
}
