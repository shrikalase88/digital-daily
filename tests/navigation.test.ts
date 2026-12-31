import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseHomeState, buildHomeUrl, shouldUseHistoryBack } from "../src/lib/navigation";

// Home state round-trips through the URL (Back/Forward restore)
assert.deepEqual(parseHomeState("?category=Markets&edition=India&q=nifty"), { pill: "Markets", region: "India", q: "nifty" });
assert.deepEqual(parseHomeState("?category=Technology"), { pill: "Technology", region: "All", q: "" });
assert.deepEqual(parseHomeState("?category=bogus&edition=Nowhere"), { pill: "All", region: "All", q: "" });
assert.equal(buildHomeUrl({ pill: "All", region: "All", q: "" }), "/");
assert.equal(buildHomeUrl(parseHomeState("?category=Sports&edition=Europe")), "/?category=Sports&edition=Europe");

// Back only when an in-app page precedes; direct landing goes home
assert.equal(shouldUseHistoryBack({ internalNav: true, referrer: "", origin: "https://x.app" }), true);
assert.equal(shouldUseHistoryBack({ internalNav: false, referrer: "https://x.app/?category=Sports", origin: "https://x.app" }), true);
assert.equal(shouldUseHistoryBack({ internalNav: false, referrer: "https://google.com/", origin: "https://x.app" }), false);
assert.equal(shouldUseHistoryBack({ internalNav: false, referrer: "", origin: "https://x.app" }), false);

const home = readFileSync("src/components/home-client.tsx", "utf8");
assert.ok(home.includes("pushState") && home.includes("popstate") && home.includes("parseHomeState"), "pill/edition push + popstate sync");
assert.ok(home.includes("PullToRefresh"), "pull-to-refresh on landing");
const tracker = readFileSync("src/components/nav-tracker.tsx", "utf8");
assert.ok(tracker.includes("scrollRestoration") && tracker.includes("scrollKey"), "scroll restoration per URL");

// Marquee: slow, pausable, reduced-motion safe
const css = readFileSync("src/app/globals.css", "utf8");
assert.ok(css.includes("dd-marquee 75s linear infinite"), "slow premium marquee");
assert.ok(css.includes("animation-play-state:paused"), "marquee pauses hover/focus/touch");
assert.ok(/prefers-reduced-motion:reduce\)\{\s*\.dd-marquee\{animation:none/.test(css), "reduced motion stops marquee");

// Pastel grading per section, dark equivalents
for (const s of ["technology", "politics-world", "finance-corporate", "markets", "sports", "weather", "news"])
  assert.ok(css.includes(`[data-pastel="${s}"]`) && css.includes(`html[data-theme="dark"] [data-pastel="${s}"]`), `pastel ${s} light+dark`);

// IP auto-location on visit, manual never overridden
const hook = readFileSync("src/hooks/use-weather-location.ts", "utf8");
assert.ok(hook.includes("autoDetectStarted") && hook.includes('source: "ip"'), "permissionless IP auto-detect once");
assert.ok(hook.includes("if (stored && !stored.isAuto) return"), "manual location retained");
console.log("navigation/marquee/location/pastel checks passed");
