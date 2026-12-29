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
console.log("All feeds utility checks passed.");
