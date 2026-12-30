import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// iPhone 320-430 regression guards (screenshot overlap/truncation)
const card = readFileSync("src/components/news-card.tsx", "utf8");
assert.ok(card.includes("flex-wrap items-baseline"), "card meta wraps");
assert.ok(!card.includes("truncate"), "card meta must not truncate");
const ticker = readFileSync("src/components/live-sports-ticker.tsx", "utf8");
assert.ok(ticker.includes("dd-ticker-scroll") && ticker.includes("overflow-x-auto"), "ticker scrolls");
assert.ok(!ticker.includes('"overflow-hidden"'), "ticker must not clip");
const dock = readFileSync("src/components/mobile-bottom-dock.tsx", "utf8");
assert.ok(dock.includes("safe-area-inset-bottom"), "dock safe-area");
const css = readFileSync("src/app/globals.css", "utf8");
assert.ok(css.includes("mask-image") && css.includes("font-size:16px"), "fade hint + iOS input zoom guard");
console.log("responsive checks passed");
// Layered glass guards
assert.ok(css.includes("--glass-panel") && css.includes("backdrop-filter:blur(18px) saturate(1.35)"), "glass blur/saturate");
assert.ok(css.includes("main section") && css.includes("input,select,textarea"), "glass sections + fields");
assert.ok(css.includes("prefers-reduced-transparency") && css.includes("@supports not"), "glass fallbacks");
console.log("layered glass checks passed");
