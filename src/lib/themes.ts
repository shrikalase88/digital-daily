import type { LucideIcon } from "lucide-react";
import { Globe2, Cpu, TrendingUp, Trophy, Newspaper } from "lucide-react";
import type { Category } from "./types";

export interface CategoryTheme {
  shortLabel: string;
  accentText: string;
  accentBar: string;
  textHover: string;
  icon: LucideIcon;
}

export const CATEGORY_THEMES: Record<Category | "default", CategoryTheme> = {
  "Politics & World": {
    shortLabel: "World",
    accentText: "text-rose-700",
    accentBar: "bg-rose-700",
    textHover: "group-hover:text-black",
    icon: Globe2,
  },
  Technology: {
    shortLabel: "Tech",
    accentText: "text-sky-700",
    accentBar: "bg-sky-700",
    textHover: "group-hover:text-black",
    icon: Cpu,
  },
  "Finance & Corporate": {
    shortLabel: "Markets",
    accentText: "text-emerald-700",
    accentBar: "bg-emerald-700",
    textHover: "group-hover:text-black",
    icon: TrendingUp,
  },
  Sports: {
    shortLabel: "Sports",
    accentText: "text-amber-700",
    accentBar: "bg-amber-700",
    textHover: "group-hover:text-black",
    icon: Trophy,
  },
  default: {
    shortLabel: "News",
    accentText: "text-zinc-600",
    accentBar: "bg-zinc-600",
    textHover: "group-hover:text-black",
    icon: Newspaper,
  },
};

export function getCategoryTheme(category: string): CategoryTheme {
  return CATEGORY_THEMES[category as Category] || CATEGORY_THEMES.default;
}
