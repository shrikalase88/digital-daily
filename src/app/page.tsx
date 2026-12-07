import { Suspense } from "react";
import HomeClient from "@/components/home-client";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { SkeletonHero, SkeletonGrid } from "@/components/skeleton-card";
import { getNewsCached } from "@/lib/news-cache";
import { CATEGORIES, type Article, type Category } from "@/lib/types";

export const dynamic = "force-dynamic";

function HomeSkeletonShell() {
  return (
    <div className="relative min-h-screen pb-mobile-dock">
      <Navbar />
      <div className="mx-auto max-w-7xl 2xl:max-w-[1536px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        <SkeletonHero />
        <SkeletonGrid />
      </div>
      <Footer />
    </div>
  );
}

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
    <Suspense fallback={<HomeSkeletonShell />}>
      <HomeFeedStream initialCategory={initialCategory} />
    </Suspense>
  );
}
