import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { classifyArticle, isQualityStory, isFreshArticle } from "../src/lib/classify";
import { buildSixtySecondSummary, extractFigures } from "../src/lib/summary";
import type { Article } from "../src/lib/types";

// Classification: football/weather never in Technology
assert.equal(classifyArticle({ title: "BYU Football wins Texas Bowl thriller", description: "AI-powered replay was used.", category: "Technology" }), "Sports");
assert.equal(classifyArticle({ title: "California storms batter coast, flooding reported", description: "Software alerts sent.", category: "Technology" }), "Politics & World");
// Freshness: 12-day-old and future items dropped, fresh kept
const now = Date.parse("2027-01-01T00:00:00Z");
assert.equal(isFreshArticle({ publishedAt: "2026-12-20T00:00:00Z" }, now), false);
assert.equal(isFreshArticle({ publishedAt: "2027-01-03T00:00:00Z" }, now), false);
assert.equal(isFreshArticle({ publishedAt: "2026-12-31T12:00:00Z" }, now), true);
// Quality gate
assert.equal(isQualityStory({ title: "Fans rip star: 'This is a joke'" }), false);
assert.equal(isQualityStory({ title: "India beat Australia by 6 wickets" }), true);
// Story-specific summary: entities + figures from feed, auto label
const a: Article = { id: "s1", title: "Reliance shares jump 4.2% after Q3 profit beats estimates",
  description: "Reliance Industries reported profit of ₹18,540 crore, up 4.2% year on year. Mukesh Ambani said retail growth stayed strong. Analysts had expected lower growth.",
  url: "https://example.com", source: "Livemint", imageUrl: null,
  publishedAt: "2026-12-31T00:00:00Z", category: "Finance & Corporate", region: "India" };
const s = buildSixtySecondSummary(a);
assert.match(s.whyItMatters, /Reliance/);
assert.match(s.whyItMatters + s.keyPoints.join(" "), /4\.2%|18,540/);
assert.match(s.attribution, /Auto-generated/);
assert.ok(extractFigures(a.description).length >= 1);
// Dark/pull/footer guards in source
const css = readFileSync("src/app/globals.css", "utf8");
assert.match(css, /html\[data-theme="dark"\] body\{background:#000!important/);
assert.match(css, /\.dd-pill-active\{background:#2997ff!important/);
assert.match(css, /pointer:fine\)\{\.dd-pull-indicator\{display:none/);
assert.match(readFileSync("src/lib/theme.ts", "utf8"), /document\.body\.style\.background/);
assert.match(readFileSync("src/components/footer.tsx", "utf8"), /getFullYear\(\)/);
assert.doesNotMatch(readFileSync("src/app/layout.tsx", "utf8"), /29 sources/);
console.log("rating-blockers.test.ts passed");
