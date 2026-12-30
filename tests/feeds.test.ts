import assert from "node:assert/strict";
import {
  cleanHtml,
  slugify,
  makeArticleId,
  normalizeImageUrl,
  dedupeAndMix,
  canonicalUrlKey,
  FEED_SOURCE_COUNT,
  FEED_SOURCES,
} from "../src/lib/feeds";
import type { Article } from "../src/lib/types";

// 1. cleanHtml strips tags, decodes entities in one pass, and collapses whitespace
assert.equal(
  cleanHtml("<p>Markets &amp; AI &#8212; <b>up</b> &nbsp; 5%</p>"),
  "Markets & AI up 5%"
);
assert.equal(cleanHtml(""), "");

// 2. slugify & makeArticleId handle punctuation, truncation, and collisions
assert.equal(slugify("  Hello, World! 2026  "), "hello-world-2026");
const idA = makeArticleId("Same Long Title Prefix", "https://example.com/a");
const idB = makeArticleId("Same Long Title Prefix", "https://example.com/b");
assert.notEqual(idA, idB);
assert.ok(makeArticleId("日本語ニュース", "https://example.com/jp").length > 0);

// 3. normalizeImageUrl filters trackers and upgrades known CDNs
assert.equal(normalizeImageUrl("https://example.com/1x1.gif"), null);
assert.equal(normalizeImageUrl("not-a-url"), null);
assert.equal(
  normalizeImageUrl("http://ichef.bbci.co.uk/news/standard/240/test.jpg"),
  "https://ichef.bbci.co.uk/news/standard/976/test.jpg"
);
assert.equal(
  normalizeImageUrl("https://i.guim.co.uk/img/media/abc/0_0_1000_600/master/1000.jpg?width=140&quality=45"),
  "https://i.guim.co.uk/img/media/abc/0_0_1000_600/master/1000.jpg?width=1000&quality=90"
);

// 4. dedupeAndMix removes duplicate titles/URLs, prioritizes images, and interleaves sources
const sampleArticles: Article[] = [
  {
    id: "1",
    title: "Market Rally Today",
    description: "Stocks up",
    url: "https://www.a.com/1",
    source: "Source A",
    imageUrl: "https://a.com/1.jpg",
    publishedAt: "2026-12-07T08:00:00Z",
    category: "Finance & Corporate",
  },
  {
    id: "2",
    title: "Market Rally Today!", // duplicate normalized title
    description: "Stocks up",
    url: "https://a.com/1-dup",
    source: "Source B",
    imageUrl: "https://b.com/1.jpg",
    publishedAt: "2026-12-07T08:05:00Z",
    category: "Finance & Corporate",
  },
  {
    id: "3",
    title: "Central Bank Hold",
    description: "Rates steady",
    url: "https://a.com/2",
    source: "Source A",
    imageUrl: null,
    publishedAt: "2026-12-07T09:00:00Z",
    category: "Finance & Corporate",
  },
  {
    id: "4",
    title: "Tech IPO Surge",
    description: "Tech up",
    url: "https://b.com/2",
    source: "Source B",
    imageUrl: "https://b.com/2.jpg",
    publishedAt: "2026-12-07T07:00:00Z",
    category: "Finance & Corporate",
  },
];

const mixed = dedupeAndMix(sampleArticles);
assert.equal(mixed.length, 3);
// Image-bearing articles come before image-less ones
assert.equal(mixed[0].imageUrl !== null, true);
assert.equal(mixed[1].imageUrl !== null, true);
assert.equal(mixed[2].id, "3");

assert.equal(canonicalUrlKey("https://www.Example.com/story/?utm_source=x&id=1"), canonicalUrlKey("https://example.com/story?id=1"));
assert.equal(FEED_SOURCE_COUNT, FEED_SOURCES.length);
assert.ok(FEED_SOURCE_COUNT >= 25);
import { classifyArticle, accessLabel, categoryFromSlug } from "../src/lib/classify";
assert.equal(classifyArticle({title:"Man City win Premier League thriller",description:"",category:"Technology"}),"Sports");
assert.equal(classifyArticle({title:"Sensex jumps as earnings beat estimates",description:"",category:"Politics & World"}),"Finance & Corporate");
assert.equal(classifyArticle({title:"Local council meets",description:"",category:"Politics & World"}),"Politics & World");
assert.equal(categoryFromSlug("finance-corporate"),"Finance & Corporate");
assert.ok(accessLabel("NY Times").includes("paywall"));
import { validateQuotes } from "../src/lib/market-validation";
import { resolveEntitlements } from "../src/lib/entitlements";
import { FEED_SOURCES as SHARED_SOURCES } from "../src/lib/sources";
assert.deepEqual(FEED_SOURCES, SHARED_SOURCES);
assert.ok(FEED_SOURCES.includes("Yahoo Finance"));
const now=Date.parse("2026-12-30T16:30:00Z");
const good=validateQuotes([
 {symbol:"USD / INR",price:89.5,change:0.1,changePercent:0.1,lastUpdated:"2026-12-30T10:00:00Z"},
 {symbol:"EUR / INR",price:105,change:0.1,changePercent:0.1,lastUpdated:"2026-12-30T10:00:00Z"},
 {symbol:"Bitcoin",price:90000,change:100,changePercent:0.1,lastUpdated:"2026-12-30T16:00:00Z"},
],now);
assert.equal(good.quotes.length,3); assert.equal(good.quotes[0].stale,true);
const bad=validateQuotes([
 {symbol:"USD / INR",price:93.68,change:0,changePercent:0,lastUpdated:"2026-12-30T10:00:00Z"},
 {symbol:"EUR / INR",price:150,change:0,changePercent:0,lastUpdated:"2026-12-30T10:00:00Z"},
 {symbol:"Bitcoin",price:48765,change:0,changePercent:60,lastUpdated:"2027-01-01T00:00:00Z"},
 {symbol:"Gold (COMEX)",price:10,change:0,changePercent:0,lastUpdated:"2026-12-30T10:00:00Z"},
],now);
assert.equal(bad.quotes.length,1); assert.ok(bad.issues.length>=3);
assert.equal(resolveEntitlements({plan:"pro",status:"active",source:"local-preview"}).plan,"free");
assert.equal(resolveEntitlements({plan:"pro",status:"active",source:"server"}).plan,"pro");
// Embed headers contract: widget must not inherit frame denial
import { readFileSync } from "node:fs";
const cfg=readFileSync(new URL("../next.config.ts",import.meta.url),"utf8");
assert.ok(cfg.includes("EMBED_ALLOWED_ORIGINS")); assert.ok(cfg.includes('source: "/widget"'));
assert.ok(cfg.includes("frame-src 'self'"));
import { sourceInitials, thumbnailPalette } from "../src/lib/thumbnail";
assert.equal(sourceInitials("BBC Sport"),"BS"); assert.equal(sourceInitials("Reuters"),"RE"); assert.equal(sourceInitials(""),"DD");
const pal=thumbnailPalette({id:"x",title:"T",category:"Sports"}); assert.ok(pal[0].startsWith("#")&&pal[1].startsWith("#"));
assert.deepEqual(pal,thumbnailPalette({id:"x",title:"T",category:"Sports"}));
console.log("All feeds utility checks passed.");
