import type { Article, Category } from "./types";
const SPORTS_STRONG = /\b(cricket|football|soccer|tennis|formula 1|f1 grand prix|nba|nfl|baseball|wicket|goalkeeper|premier league|world cup|olympic|darts championship|touchdown|quarterback|texas bowl|bowl game|college football|wwe|grand slam|ipl|test match|odi|t20|goal scorer|hat-trick)\b/i;
const WEATHER_STRONG = /\b(hurricane|tropical storm|winter storm|severe storm|storms? (hit|lash|slam|batter)|flooding|floods?|heat ?wave|wildfire|earthquake|landslide|blizzard|tornado|monsoon (rain|flood)|heavy rainfall|weather warning)\b/i;
// Plain weather/event headlines from tech-default sources (e.g. The Verge
// "California storms threaten Rose Parade") carry no verb from WEATHER_STRONG
// and no tech signal — they are world news, not Technology.
const WEATHER_TITLE = /\b(storms?|hurricane|tropical storm|winter storm|snowstorm|blizzard|heat ?wave|wildfires?|earthquakes?|flooding|floods?|tornado(?:es)?|landslides?|monsoon|heavy rain|rainfall|rose parade)\b/i;
const TECH_TITLE = /\b(ai|iphone|android|software|chips?|semiconductors?|smartphones?|cybersecurity|data breach|malware|ransomware|openai|google|apple|microsoft|meta|nvidia|apps?|gadgets?|robots?|drones?|electric vehicles?|spacex|rockets?|satellites?|vulnerabilit\w*|llm)\b/i;
const RULES: [Category, RegExp][] = [
 ["Sports", SPORTS_STRONG],
 ["Finance & Corporate", /\b(sensex|nifty|stock market|shares? (rise|fall|jump|drop)|earnings|quarterly profit|ipo|merger|acquisition|inflation|interest rate|rupee|dollar index|oil prices?|gold prices?)\b/i],
 ["Technology", /\b(iphone|android|artificial intelligence|\bai\b|chip|semiconductor|software|app update|cybersecurity|data breach|smartphone|openai|google pixel|vulnerabilit\w*|malware|ransomware|zero-day|exploit|llm|large language model|hugging face|open-source model)\b/i],
 ["Politics & World", /\b(election|parliament|prime minister|president|war|ceasefire|summit|sanctions|supreme court|government)\b/i],
];
/** Keyword guard: strong sports/weather signals always win (football and
 *  storms must never sit in Technology); otherwise override only on a
 *  single unambiguous signal. */
export function classifyArticle(a: Pick<Article,"title"|"description"|"category">): Category {
  const title = a.title || "";
  const text = `${title} ${a.description}`;
  if (SPORTS_STRONG.test(title)) return "Sports";
  if (WEATHER_STRONG.test(title) && a.category === "Technology") return "Politics & World";
  if (a.category === "Technology" && WEATHER_TITLE.test(title) && !TECH_TITLE.test(title)) return "Politics & World";
  const hits = RULES.filter(([,re]) => re.test(text)).map(([c])=>c);
  if (hits.length===1 && hits[0]!==a.category) return hits[0];
  if (hits.includes("Sports") && a.category === "Technology") return "Sports";
  return a.category;
}
const PROFANITY = /\b(fuck\w*|shit\w*|bitch\w*|bastard|asshole|dickhead|motherfucker)\b/i;
const CLICKBAIT = /(you won'?t believe|shocking truth|fans (rip|slam|blast)|inferiority complex|this is a joke|breaks silence|drops bombshell|goes viral|netizens|trolls? (slam|rip)|watch:|in pics|here'?s why|what happens next will)/i;
/** Editorial quality gate for Most Read / Top Briefing / B2B widget:
 *  no profanity or clickbait framing in promoted slots. */
export function isQualityStory(a: Pick<Article,"title">): boolean {
  return !PROFANITY.test(a.title) && !CLICKBAIT.test(a.title);
}
export const MAX_ARTICLE_AGE_MS = 96 * 60 * 60 * 1000; // 4 days, freshness-first
export function isFreshArticle(a: Pick<Article,"publishedAt">, now = Date.now()): boolean {
  const ts = Date.parse(a.publishedAt);
  if (!Number.isFinite(ts)) return false;
  return ts <= now + 60 * 60 * 1000 && now - ts <= MAX_ARTICLE_AGE_MS;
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
