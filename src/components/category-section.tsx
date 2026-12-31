import NewsCard from "@/components/news-card";
import type { Article, Category } from "@/lib/types";
import type { ViewMode } from "./view-mode-toggle";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CATEGORY_SLUGS } from "@/lib/classify";

export default function CategorySection({
  category,
  articles,
  viewMode = "bento",
}: {
  category: Category;
  articles: Article[];
  onCategoryChange?: (cat: Category) => void; // retained for callers; See-all is a real route
  viewMode?: ViewMode;
}) {
  const sorted = [...articles].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const displayArticles = sorted.slice(0, 4);

  const gridClass = viewMode === "compact" ? "news-compact-grid" : "grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2";

  return (
    <section data-pastel={CATEGORY_SLUGS[category]} className="dd-pastel mb-12 w-full max-w-full min-w-0">
      <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-black/[0.08] pt-6">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="font-[family-name:var(--font-editorial)] text-[22px] sm:text-2xl font-bold tracking-tight text-[#1d1d1f]">
            {category}
          </h2>
        </div>

        <Link
          href={`/section/${CATEGORY_SLUGS[category]}`}
          className="group inline-flex min-w-0 shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-zinc-600 hover:text-[#1d1d1f] transition-colors"
        >
          <span>See all ({articles.length})</span>
          <ArrowRight
            size={12}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {displayArticles.length === 0 ? (
        <p className="rounded-2xl border border-black/[0.08] bg-white p-4 text-xs text-zinc-600">No {category} stories in this edition right now. Try All Editions for the full feed.</p>
      ) : (
      <div className={gridClass}>
        {displayArticles.map((article, i) => (
          <NewsCard key={article.id + i} article={article} viewMode={viewMode} />
        ))}
      </div>
      )}
    </section>
  );
}
