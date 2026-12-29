import NewsCard from "@/components/news-card";
import type { Article, Category } from "@/lib/types";
import { getCategoryTheme } from "@/lib/themes";
import type { ViewMode } from "./view-mode-toggle";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CATEGORY_SLUGS } from "@/lib/classify";

export default function CategorySection({
  category,
  articles,
  onCategoryChange,
  viewMode = "bento",
}: {
  category: Category;
  articles: Article[];
  onCategoryChange?: (cat: Category) => void;
  viewMode?: ViewMode;
}) {
  const sorted = [...articles].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const displayArticles = sorted.slice(0, 4);
  const theme = getCategoryTheme(category);

  const gridClass =
    viewMode === "compact"
      ? "news-compact-grid"
      : viewMode === "visual"
      ? "news-visual-grid"
      : "news-grid";

  return (
    <section className="border-t border-black/[0.08] pt-6 mb-10">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className={`h-4 w-1 rounded-full ${theme.accentBar}`} />
          <h2 className="font-[family-name:var(--font-editorial)] text-xl font-bold tracking-tight text-[#141413]">
            {category}
          </h2>
        </div>

        <Link
          href={`/section/${CATEGORY_SLUGS[category]}`}
          onClick={() => onCategoryChange?.(category)}
          className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-[#141413] transition-colors"
        >
          <span>See all ({articles.length})</span>
          <ArrowRight
            size={12}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {displayArticles.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-white/60 p-4 text-xs text-zinc-600">No {category} stories in this edition right now. Try All Editions for the full feed.</p>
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
