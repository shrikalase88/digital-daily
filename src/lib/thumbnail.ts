import type { Article } from "./types";

/** Restrained, desaturated editorial palettes per category — no neon AI gradients. */
const PALETTES: Record<string, [string, string][]> = {
  "Politics & World": [["#3a3f4a", "#23262e"], ["#4a3a3a", "#2e2323"], ["#37424a", "#20282e"]],
  Technology: [["#2e3d4a", "#1b2530"], ["#33414a", "#202b33"], ["#2c3a44", "#1a242c"]],
  "Finance & Corporate": [["#2f4238", "#1c2a23"], ["#3a4234", "#242a20"], ["#2c3e3a", "#1a2724"]],
  Sports: [["#4a3f2c", "#2e2719"], ["#42382e", "#292219"], ["#3d3a2c", "#26241a"]],
  default: [["#3a3a3c", "#242426"], ["#44403c", "#2a2724"], ["#3c4043", "#25282a"]],
};

export function thumbnailPalette(article: Pick<Article, "id" | "title" | "category">): [string, string] {
  const options = PALETTES[article.category] ?? PALETTES.default;
  let hash = 0;
  const seed = `${article.id}:${article.title}`;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return options[hash % options.length];
}

export function sourceInitials(source: string): string {
  const words = source.replace(/[^a-zA-Z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return "DD";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
