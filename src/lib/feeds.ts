import Parser from "rss-parser";
import type { Article, Category, Region } from "./types";
import { classifyArticle, isFreshArticle } from "./classify";

interface FeedConfig {
  url: string;
  source: string;
  category: Category;
  region: Region;
  timeout?: number;
  retries?: number;
}

// Curated global & regional news sources
const FEEDS: FeedConfig[] = [
  // ── Politics & World (India, USA, Europe & Global) ──
  { url: "https://indianexpress.com/section/world/feed/", source: "Indian Express", category: "Politics & World", region: "India", timeout: 4000 },
  { url: "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml", source: "Hindustan Times", category: "Politics & World", region: "India", timeout: 4000 },
  { url: "https://www.thehindu.com/news/national/feeder/default.rss", source: "The Hindu", category: "Politics & World", region: "India", timeout: 4000 },
  { url: "https://feeds.feedburner.com/ndtvnews-top-stories", source: "NDTV", category: "Politics & World", region: "India", timeout: 4000 },

  { url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml", source: "NY Times", category: "Politics & World", region: "USA", timeout: 4000 },
  { url: "https://www.theguardian.com/us-news/rss", source: "The Guardian US", category: "Politics & World", region: "USA", timeout: 4000 },
  { url: "https://rss.politico.com/politics-news.xml", source: "Politico", category: "Politics & World", region: "USA", timeout: 4000 },
  { url: "https://feeds.npr.org/1001/rss.xml", source: "NPR", category: "Politics & World", region: "USA", timeout: 4000 },

  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC News", category: "Politics & World", region: "Europe", timeout: 4000 },
  { url: "https://www.theguardian.com/world/rss", source: "The Guardian", category: "Politics & World", region: "Europe", timeout: 4000 },
  { url: "https://www.france24.com/en/rss", source: "France 24", category: "Politics & World", region: "Europe", timeout: 4000 },

  // ── Technology (USA, Global & India) ──
  { url: "https://www.theverge.com/rss/index.xml", source: "The Verge", category: "Technology", region: "USA", timeout: 4000 },
  { url: "https://www.wired.com/feed/rss", source: "Wired", category: "Technology", region: "USA", timeout: 4000 },
  { url: "https://feeds.arstechnica.com/arstechnica/index", source: "Ars Technica", category: "Technology", region: "USA", timeout: 4000 },
  { url: "https://huggingface.co/blog/feed.xml", source: "Hugging Face", category: "Technology", region: "Global", timeout: 4000 },
  { url: "https://www.infoworld.com/feed", source: "InfoWorld", category: "Technology", region: "USA", timeout: 4000 },
  { url: "https://feeds.feedburner.com/TheHackersNews", source: "The Hacker News", category: "Technology", region: "Global", timeout: 4000 },
  { url: "https://www.techradar.com/rss", source: "TechRadar", category: "Technology", region: "Global", timeout: 4000 },
  { url: "https://indianexpress.com/section/technology/feed/", source: "Indian Express Tech", category: "Technology", region: "India", timeout: 4000 },

  // ── Finance & Corporate (USA, Europe & India) ──
  { url: "https://www.livemint.com/rss/markets", source: "Livemint", category: "Finance & Corporate", region: "India", timeout: 4000 },
  { url: "https://economictimes.indiatimes.com/news/rssfeeds/1715249553.cms", source: "Economic Times", category: "Finance & Corporate", region: "India", timeout: 4000 },
  { url: "https://finance.yahoo.com/news/rssindex", source: "Yahoo Finance", category: "Finance & Corporate", region: "USA", timeout: 4000 },
  { url: "https://feeds.content.dowjones.io/public/rss/mw_topstories", source: "MarketWatch", category: "Finance & Corporate", region: "USA", timeout: 4000 },
  { url: "https://fortune.com/feed/", source: "Fortune", category: "Finance & Corporate", region: "USA", timeout: 4000 },
  { url: "https://seekingalpha.com/feed.xml", source: "Seeking Alpha", category: "Finance & Corporate", region: "Global", timeout: 4000 },

  // ── Sports (Cricket, Football, F1 & Global) ──
  { url: "https://www.espncricinfo.com/rss/content/story/feeds/0.xml", source: "ESPN Cricinfo", category: "Sports", region: "India", timeout: 4000 },
  { url: "https://www.sportskeeda.com/feed/cricket", source: "Sportskeeda", category: "Sports", region: "India", timeout: 4000 },
  { url: "https://feeds.bbci.co.uk/sport/rss.xml", source: "BBC Sport", category: "Sports", region: "Europe", timeout: 4000 },
  { url: "https://www.skysports.com/rss/12040", source: "Sky Sports Football", category: "Sports", region: "Europe", timeout: 4000 },
  { url: "https://www.skysports.com/rss/12433", source: "Sky Sports F1", category: "Sports", region: "Europe", timeout: 4000 },
  { url: "https://www.motorsport.com/rss/f1/news/", source: "Motorsport.com", category: "Sports", region: "Global", timeout: 4000 },
];

export { FEED_SOURCES, FEED_SOURCE_COUNT } from "./sources";

export function canonicalUrlKey(raw: string): string {
  try {
    const u = new URL(raw);
    u.hash = "";
    for (const k of Array.from(u.searchParams.keys())) {
      if (/^(utm_|fbclid|gclid|mc_|ref$|output$)/i.test(k)) u.searchParams.delete(k);
    }
    return `${u.hostname.replace(/^www\./i, "")}${u.pathname.replace(/\/$/, "")}${u.search}`.toLowerCase();
  } catch { return raw.trim().toLowerCase(); }
}
export function normalizedTitleKey(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 120);
}

const parserCache = new Map<string, Parser>();

function getParser(timeout: number): Parser {
  const cacheKey = `parser-${timeout}`;
  let parser = parserCache.get(cacheKey);
  if (!parser) {
    parser = new Parser({
      timeout,
      customFields: {
        item: [
          ["media:content", "mediaContent", { keepArray: true }],
          ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
          ["media:group", "mediaGroup"],
          ["enclosure", "enclosure"],
          ["content:encoded", "contentEncoded"],
        ],
      },
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
        "Cache-Control": "no-cache",
      },
    });
    parserCache.set(cacheKey, parser);
  }
  return parser;
}

function shortHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 72);
}

export function makeArticleId(title: string, url: string): string {
  const slug = slugify(title);
  const hash = shortHash(url || title);
  return slug ? `${slug}-${hash}` : hash;
}

const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
  "&#x2F;": "/",
  "&apos;": "'",
  "&nbsp;": " ",
};

const ENTITY_OR_NUMERIC_RE = /&(?:amp|lt|gt|quot|apos|nbsp|#x27|#x2F|#\d+);/g;

export function cleanHtml(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(ENTITY_OR_NUMERIC_RE, (m) => HTML_ENTITIES[m] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes and upgrades CDN URLs to high-resolution formats
 */
export function normalizeImageUrl(url: unknown): string | null {
  if (typeof url !== "string" || !url.startsWith("http")) return null;
  let clean = url.trim();

  if (
    clean.includes("1x1") ||
    clean.includes("spacer") ||
    clean.includes("feedburner") ||
    clean.includes("doubleclick") ||
    clean.includes("pixel.wp.com")
  ) {
    return null;
  }

  if (clean.startsWith("http://")) {
    clean = "https://" + clean.slice(7);
  }

  if (clean.includes("ichef.bbci.co.uk")) {
    clean = clean.replace(/\/standard\/\d+\//, "/standard/976/");
  } else if (clean.includes("i.guim.co.uk")) {
    clean = clean.replace(/width=\d+/, "width=1000").replace(/quality=\d+/, "quality=90");
  } else if (clean.includes("indianexpress.com")) {
    clean = clean.replace(/\/\d+x\d+\//, "/1200x675/");
  } else if (clean.includes("hindustantimes.com") || clean.includes("livemint.com")) {
    clean = clean.replace(/\/\d+x\d+\//, "/1600x900/");
  } else if (clean.includes("ndtv.com") && clean.includes("_thumb_")) {
    clean = clean.replace(/_thumb_\d+x\d+/, "");
  }

  return clean;
}

function pickBestMediaUrl(media: unknown): string | null {
  if (!media) return null;
  if (Array.isArray(media)) {
    let bestUrl: string | null = null;
    let bestWidth = -1;
    for (const entry of media) {
      if (!entry || typeof entry !== "object") continue;
      const obj = entry as { $?: { url?: string; width?: string }; url?: string; width?: number };
      const rawUrl = obj.$?.url || obj.url;
      const normalized = normalizeImageUrl(rawUrl);
      if (!normalized) continue;
      const rawWidth = obj.$?.width ?? obj.width;
      const width = rawWidth ? parseInt(String(rawWidth), 10) || 0 : 0;
      if (width > bestWidth) {
        bestWidth = width;
        bestUrl = normalized;
      }
    }
    return bestUrl;
  }
  if (typeof media === "object") {
    const obj = media as { $?: { url?: string }; url?: string };
    return normalizeImageUrl(obj.$?.url || obj.url);
  }
  return null;
}

function extractUniversalImage(item: Parser.Item & Record<string, unknown>): string | null {
  try {
    // 1. Standard RSS Enclosure
    if (item.enclosure && typeof item.enclosure === "object") {
      const enc = item.enclosure as { url?: string; type?: string };
      if (!enc.type || enc.type.startsWith("image")) {
        const normalized = normalizeImageUrl(enc.url);
        if (normalized) return normalized;
      }
    }

    const mediaGroup = item.mediaGroup as Record<string, unknown> | undefined;

    // 2. Media Content (select highest resolution without sorting allocations)
    const contentImg = pickBestMediaUrl(item.mediaContent || mediaGroup?.["media:content"]);
    if (contentImg) return contentImg;

    // 3. Media Thumbnail
    const thumbImg = pickBestMediaUrl(item.mediaThumbnail || mediaGroup?.["media:thumbnail"]);
    if (thumbImg) return thumbImg;

    // 4. HTML parsing from contentEncoded, content, description, summary
    const htmlPayload = [
      item.contentEncoded,
      item["content:encoded"],
      item.content,
      item.summary,
      item.description,
    ]
      .filter(Boolean)
      .join(" ");

    if (htmlPayload.trim()) {
      const ytMatch = htmlPayload.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/i);
      if (ytMatch?.[1]) return `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;

      const srcsetMatch = htmlPayload.match(/srcset=["']([^"']+)["']/i);
      if (srcsetMatch?.[1]) {
        const parts = srcsetMatch[1].split(",");
        for (let i = parts.length - 1; i >= 0; i--) {
          const candidateUrl = parts[i].trim().split(" ")[0];
          const normalized = normalizeImageUrl(candidateUrl);
          if (normalized) return normalized;
        }
      }

      const imgMatch = htmlPayload.match(/<img[^>]+(?:src|data-src|data-original)=["'](https?:\/\/[^"'\s>]+)/i);
      if (imgMatch?.[1]) {
        const normalized = normalizeImageUrl(imgMatch[1]);
        if (normalized) return normalized;
      }
    }
  } catch (err) {
    console.error("Image extraction error:", err);
  }
  return null;
}

function roundRobinInterleave(articles: Article[]): Article[] {
  if (articles.length === 0) return [];
  const bySource = new Map<string, Article[]>();
  for (const a of articles) {
    const src = a.source || "Unknown";
    let list = bySource.get(src);
    if (!list) {
      list = [];
      bySource.set(src, list);
    }
    list.push(a);
  }

  const buckets = Array.from(bySource.values());
  const cursors = new Int32Array(buckets.length);
  const result: Article[] = [];
  let remaining = articles.length;

  while (remaining > 0) {
    for (let i = 0; i < buckets.length; i++) {
      const idx = cursors[i];
      const bucket = buckets[i];
      if (idx < bucket.length) {
        result.push(bucket[idx]);
        cursors[i] = idx + 1;
        remaining--;
      }
    }
  }

  return result;
}

export function dedupeAndMix(all: Article[]): Article[] {
  const seenTitle = new Set<string>();
  const seenUrl = new Set<string>();
  const timestamped: Array<{ article: Article; ts: number }> = [];

  for (const a of all) {
    const titleKey = normalizedTitleKey(a.title);
    const urlKey = a.url ? canonicalUrlKey(a.url) : "";
    if (seenTitle.has(titleKey) || (urlKey && seenUrl.has(urlKey))) continue;
    seenTitle.add(titleKey);
    if (urlKey) seenUrl.add(urlKey);
    const ts = Date.parse(a.publishedAt) || 0;
    timestamped.push({ article: a, ts });
  }

  timestamped.sort((a, b) => b.ts - a.ts);

  // Group by category, prioritizing articles with images first, then round-robin by source
  const byCategory = new Map<string, Article[]>();
  for (const { article } of timestamped) {
    let list = byCategory.get(article.category);
    if (!list) {
      list = [];
      byCategory.set(article.category, list);
    }
    list.push(article);
  }

  const mixed: Article[] = [];
  for (const articles of byCategory.values()) {
    const withImg: Article[] = [];
    const withoutImg: Article[] = [];
    for (const a of articles) {
      if (a.imageUrl) withImg.push(a);
      else withoutImg.push(a);
    }
    mixed.push(...roundRobinInterleave(withImg), ...roundRobinInterleave(withoutImg));
  }

  return mixed;
}

async function fetchFeedWithRetry(config: FeedConfig, attempt = 1): Promise<Article[]> {
  const timeout = config.timeout || 4000;
  const maxRetries = config.retries ?? 1;

  try {
    const parser = getParser(timeout);
    const feed = await parser.parseURL(config.url);
    const fallbackIso = new Date().toISOString();

    return (feed.items || []).slice(0, 8).map((item) => {
      const rawTitle = item.title || "";
      const title = cleanHtml(rawTitle) || "Untitled";
      const rawDescription = item.contentSnippet || item.summary || item.description || "";
      const url = item.link || "";

      const description = cleanHtml(rawDescription).slice(0, 700);
      return {
        id: makeArticleId(title, url),
        title,
        description,
        url,
        source: config.source,
        imageUrl: extractUniversalImage(item),
        publishedAt: item.isoDate || item.pubDate || fallbackIso,
        category: classifyArticle({ title, description, category: config.category }),
        region: config.region,
      };
    });
  } catch (err) {
    const error = err as Error & { code?: string };
    if (
      attempt < maxRetries &&
      (error.code === "ETIMEDOUT" || error.code === "ECONNRESET" || error.message.includes("timeout"))
    ) {
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
      return fetchFeedWithRetry(config, attempt + 1);
    }
    console.error(`RSS failed [${config.source}]:`, error.message);
    return [];
  }
}

export const FEED_DEADLINE_MS = 4500;
export async function aggregateNews(deadlineMs = FEED_DEADLINE_MS): Promise<Article[]> {
  // Partial results at deadline: one slow publisher must not black-screen launch.
  const collected: Article[] = [];
  let settled = 0;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, deadlineMs);
    for (const f of FEEDS) {
      fetchFeedWithRetry(f).then((a) => collected.push(...a)).catch(() => {}).finally(() => {
        if (++settled === FEEDS.length) { clearTimeout(timer); resolve(); }
      });
    }
  });
  return dedupeAndMix(collected.filter((a) => isFreshArticle(a))); // freshness-first: drop stale/future tail
}
