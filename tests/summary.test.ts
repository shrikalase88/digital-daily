import assert from "node:assert/strict";
import { buildSixtySecondSummary, splitSentences } from "../src/lib/summary";
import { FEED_SOURCES, FEED_SOURCE_COUNT } from "../src/lib/sources";
import type { Article } from "../src/lib/types";

const base: Article = {
  id: "x-1", title: "Chip maker unveils new AI accelerator",
  description: "The company unveiled a new AI accelerator on Monday. It claims twice the performance of the previous model. Pricing was not announced. Shipments begin next quarter for data centres. A consumer version may follow later.",
  url: "https://example.com/story", source: "The Verge", imageUrl: null,
  publishedAt: "2026-12-31T00:00:00.000Z", category: "Technology", region: "USA",
};

const s = buildSixtySecondSummary(base);
assert.match(s.whatHappened, /unveiled a new AI accelerator/);
assert.ok(s.keyPoints.length >= 2 && s.keyPoints.length <= 3);
assert.ok(s.whyItMatters.length > 10 && s.whatNext.length > 10);
assert.match(s.attribution, /publisher feed/);
assert.ok(s.readSeconds <= 60 && s.readSeconds >= 15);

// Title-only feed (e.g. Hugging Face): no invented detail
const t = buildSixtySecondSummary({ ...base, description: "", source: "Hugging Face" });
assert.match(t.whatHappened, /Hugging Face reports/);
assert.match(t.keyPoints.join(" "), /without inventing detail/);

assert.equal(splitSentences("One sentence here. Another one follows!").length, 2);

// Source swap: 9to5Mac out, five requested tech sources in
assert.ok(!FEED_SOURCES.includes("9to5Mac"));
for (const name of ["The Verge", "Wired", "Hugging Face", "InfoWorld", "The Hacker News"])
  assert.ok(FEED_SOURCES.includes(name), `missing ${name}`);
assert.equal(FEED_SOURCE_COUNT, 31);
assert.equal(new Set(FEED_SOURCES).size, FEED_SOURCES.length);

console.log("summary.test.ts passed");
