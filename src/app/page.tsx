import { Suspense } from "react";
import HomeClient from "@/components/home-client";
import AppShellSkeleton from "@/components/app-shell-skeleton";
import { getNewsCached } from "@/lib/news-cache";
import { CATEGORIES, type Article, type Category } from "@/lib/types";

export const dynamic = "force-dynamic";


async function HomeFeedStream({
  initialCategory,
}: {
  initialCategory: Category | null;
}) {
  let articles: Article[] = [];
  let updatedAt: string | null = null;

  try {
    const result = await getNewsCached();
    articles = result.articles;
    updatedAt = result.updatedAt;
  } catch {
    /* Client component falls back cleanly to /api/news */
  }

  return (
    <HomeClient
      initialArticles={articles}
      initialUpdatedAt={updatedAt}
      initialCategory={initialCategory}
    />
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const rawCat = params?.category as Category | undefined;
  const initialCategory =
    rawCat && CATEGORIES.includes(rawCat) ? rawCat : null;

  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <HomeFeedStream initialCategory={initialCategory} />
    </Suspense>
  );
}
