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
    accentText: "text-rose-400",
    accentBar: "bg-rose-500",
    textHover: "group-hover:text-white",
    icon: Globe2,
  },
  Technology: {
    shortLabel: "Tech",
    accentText: "text-sky-400",
    accentBar: "bg-sky-500",
    textHover: "group-hover:text-white",
    icon: Cpu,
  },
  "Finance & Corporate": {
    shortLabel: "Markets",
    accentText: "text-emerald-400",
    accentBar: "bg-emerald-500",
    textHover: "group-hover:text-white",
    icon: TrendingUp,
  },
  Sports: {
    shortLabel: "Sports",
    accentText: "text-amber-400",
    accentBar: "bg-amber-500",
    textHover: "group-hover:text-white",
    icon: Trophy,
  },
  default: {
    shortLabel: "News",
    accentText: "text-zinc-400",
    accentBar: "bg-zinc-500",
    textHover: "group-hover:text-white",
    icon: Newspaper,
  },
};

export function getCategoryTheme(category: string): CategoryTheme {
  return CATEGORY_THEMES[category as Category] || CATEGORY_THEMES.default;
}
