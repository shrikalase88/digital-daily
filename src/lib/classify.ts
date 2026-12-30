import type { Article, Category } from "./types";
const RULES: [Category, RegExp][] = [
 ["Sports", /\b(cricket|football|soccer|tennis|formula 1|f1 grand prix|nba|baseball|wicket|goalkeeper|premier league|world cup|olympic|darts championship)\b/i],
 ["Finance & Corporate", /\b(sensex|nifty|stock market|shares? (rise|fall|jump|drop)|earnings|quarterly profit|ipo|merger|acquisition|inflation|interest rate|rupee|dollar index|oil prices?|gold prices?)\b/i],
 ["Technology", /\b(iphone|android|artificial intelligence|\bai\b|chip|semiconductor|software|app update|cybersecurity|data breach|smartphone|openai|google pixel|vulnerabilit\w*|malware|ransomware|zero-day|exploit|llm|large language model|hugging face|open-source model)\b/i],
 ["Politics & World", /\b(election|parliament|prime minister|president|war|ceasefire|summit|sanctions|supreme court|government)\b/i],
];
/** Keyword guard: only override feed category on a strong, unambiguous signal. */
export function classifyArticle(a: Pick<Article,"title"|"description"|"category">): Category {
  const text = `${a.title} ${a.description}`;
  const hits = RULES.filter(([,re]) => re.test(text)).map(([c])=>c);
  if (hits.length===1 && hits[0]!==a.category) return hits[0];
  return a.category;
}
export const PAYWALLED_SOURCES = new Set(["NY Times","MarketWatch","Fortune","Seeking Alpha"]);
export function accessLabel(source:string){ return PAYWALLED_SOURCES.has(source) ? "Publisher may paywall" : "Free to read at publisher"; }
export function whyItMatters(a: Article): string {
  const base = a.description?.trim();
  const cat: Record<Category,string> = {
    "Politics & World":"It can affect policy, safety and everyday costs beyond the headline.",
    "Technology":"It signals where products, platforms and digital habits are heading.",
    "Finance & Corporate":"It can move markets, jobs and household money decisions.",
    "Sports":"It shapes the season narrative fans will be following next.",
  };
  return base ? `${base} ${cat[a.category]}` : cat[a.category];
}
export function relatedStories(a: Article, all: Article[], n=4): Article[] {
  const words = new Set(a.title.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(x=>x.length>3));
  return all.filter(x=>x.id!==a.id).map(x=>({x,s:(x.category===a.category?2:0)+(x.source===a.source?1:0)+x.title.toLowerCase().split(/\s+/).filter(t=>words.has(t)).length}))
    .sort((p,q)=>q.s-p.s || Date.parse(q.x.publishedAt)-Date.parse(p.x.publishedAt)).slice(0,n).map(o=>o.x);
}
export const CATEGORY_SLUGS: Record<Category,string> = {"Politics & World":"politics-world","Technology":"technology","Finance & Corporate":"finance-corporate","Sports":"sports"};
export function categoryFromSlug(slug:string): Category|null {
  const e = Object.entries(CATEGORY_SLUGS).find(([,v])=>v===slug); return e ? e[0] as Category : null;
}
