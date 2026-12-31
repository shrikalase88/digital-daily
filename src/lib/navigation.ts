import { CATEGORIES, REGIONS, type Category, type Region } from "@/lib/types";

export type CategoryPill = "All" | Category | "Markets";
export interface HomeState { pill: CategoryPill; region: Region | "All"; q: string }

export function parseHomeState(search: string): HomeState {
  const p = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const cat = p.get("category");
  const pill: CategoryPill =
    cat === "Markets" || (cat !== null && (CATEGORIES as string[]).includes(cat))
      ? (cat as CategoryPill) : "All";
  const ed = p.get("edition");
  const region: Region | "All" =
    ed !== null && (REGIONS as string[]).includes(ed) ? (ed as Region) : "All";
  return { pill, region, q: p.get("q") ?? "" };
}

export function buildHomeUrl({ pill, region, q }: HomeState): string {
  const p = new URLSearchParams();
  if (pill !== "All") p.set("category", pill);
  if (region !== "All") p.set("edition", region);
  if (q.trim()) p.set("q", q.trim());
  const qs = p.toString();
  return qs ? `/?${qs}` : "/";
}

/** Only use history.back() when we know an in-app page precedes this one. */
export function shouldUseHistoryBack(opts: {
  internalNav: boolean; referrer: string; origin: string;
}): boolean {
  if (opts.internalNav) return true;
  try { return !!opts.referrer && new URL(opts.referrer).origin === opts.origin; }
  catch { return false; }
}

export const INTERNAL_NAV_KEY = "dd-internal-nav";
export const scrollKey = (url: string) => `dd-scroll:${url}`;
