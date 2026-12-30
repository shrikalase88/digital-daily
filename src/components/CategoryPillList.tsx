import { CATEGORIES } from "@/lib/types";
import type { Category } from "@/lib/types";
import { getCategoryTheme } from "@/lib/themes";
import { motion } from "framer-motion";

interface CategoryPillListProps {
  activeCategory?: Category | null;
  onCategoryChange?: (cat: Category | null) => void;
}

export default function CategoryPillList({
  activeCategory,
  onCategoryChange,
}: CategoryPillListProps) {
  return (
    <>
      {CATEGORIES.map((cat) => {
        const theme = getCategoryTheme(cat);
        const isActive = activeCategory === cat;
        return (
          <button
            key={cat}
            role="tab"
            aria-selected={isActive}
            onClick={() => onCategoryChange?.(cat)}
            className={`relative px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]/30 ${
              isActive
                ? "text-[#141413] font-semibold"
                : "text-zinc-600 hover:text-[#141413]"
            }`}
          >
            <span>{theme.shortLabel}</span>
            {isActive && (
              <motion.span layoutId="nav-underline" className={`absolute inset-x-3 -bottom-[11px] h-[3px] rounded-full ${theme.accentBar}`} />
            )}
          </button>
        );
      })}
    </>
  );
}
