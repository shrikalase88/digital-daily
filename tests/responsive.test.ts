import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// iPhone 320-430 regression guards (screenshot overlap/truncation)
const card = readFileSync("src/components/news-card.tsx", "utf8");
assert.ok(card.includes("flex-wrap items-baseline"), "card meta wraps");
assert.ok(!card.includes("truncate"), "card meta must not truncate");
const ticker = readFileSync("src/components/live-sports-ticker.tsx", "utf8");
assert.ok(ticker.includes("dd-marquee") && ticker.includes("overflow-hidden"), "ticker premium marquee, no truncation");
assert.ok(!ticker.includes('"overflow-hidden"'), "ticker must not clip");
const dock = readFileSync("src/components/mobile-bottom-dock.tsx", "utf8");
assert.ok(dock.includes("safe-area-inset-bottom"), "dock safe-area");
const css = readFileSync("src/app/globals.css", "utf8");
assert.ok(css.includes("mask-image") && css.includes("font-size:16px"), "fade hint + iOS input zoom guard");
console.log("responsive checks passed");
// Layered glass guards
assert.ok(css.includes("--glass-panel") && css.includes("backdrop-filter:blur(24px) saturate(1.6)"), "glass blur/saturate");
assert.ok(css.includes("main section") && css.includes("input,select,textarea"), "glass sections + fields");
assert.ok(css.includes("prefers-reduced-transparency") && css.includes("@supports not"), "glass fallbacks");
console.log("layered glass checks passed");
// Right-side truncation guards (iPhone screenshots: sections/cards/See all/weather/markets)
assert.ok(css.includes(".grid{grid-template-columns:minmax(0,1fr)}"), "implicit grid column minmax guard");
assert.ok(css.includes(".grid>*{min-width:0;max-width:100%}"), "grid children shrink");
assert.ok(css.includes("main section{width:auto;max-width:100%;min-width:0}"), "section within page padding");
const home = readFileSync("src/components/home-client.tsx", "utf8");
assert.ok(home.includes("grid-cols-[minmax(0,1fr)]") && home.includes("min-w-0 max-w-full lg:col-span-8"), "home feed/sidebar columns shrink");
const cat = readFileSync("src/components/category-section.tsx", "utf8");
assert.ok(cat.includes("flex-wrap") && cat.includes("whitespace-nowrap"), "See all stays inside");
const side = readFileSync("src/components/sidebar.tsx", "utf8");
assert.ok(side.includes("w-full max-w-full min-w-0") && side.includes("shrink-0"), "Also in News thumbnails inside");
const stock = readFileSync("src/components/stock-widget.tsx", "utf8");
assert.ok(stock.includes("min-[430px]:grid-cols-2"), "instrument cards 1col on iPhone, 2col only when fits");
console.log("mobile right-truncation checks passed");
// Category pills + back button guards
const search = readFileSync("src/components/search-bar.tsx", "utf8");
assert.ok(!search.includes("SlidersHorizontal") && !search.includes("Filter sources"), "source filter removed");
assert.ok(home.includes("CATEGORY_PILLS") && home.includes('label: "Tech"') && home.includes('label: "Markets"'), "category pills present");
assert.ok(home.includes('aria-label="News categories"') && home.includes("overflow-x-auto") && home.includes("aria-pressed"), "scrollable pills with active state");
assert.ok(!home.includes("ViewModeToggle") && !home.includes("disabledSources"), "view options + source filter gone from home");
const back = readFileSync("src/components/back-button.tsx", "utf8");
assert.ok(back.includes("sticky") && back.includes("router.back()") && back.includes("min-h-11") && back.includes("shouldUseHistoryBack"), "highlighted sticky back button, internal-nav aware");
const story = readFileSync("src/app/story/[id]/page.tsx", "utf8");
assert.ok(story.includes("<BackButton/>") && story.includes("60-second summary"), "story detail back + 60s overview");
console.log("category pills + back button checks passed");
