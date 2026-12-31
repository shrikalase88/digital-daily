import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { classifyArticle } from "../src/lib/classify";

// Weather/event headline from a tech-default source must leave Technology,
// even without a WEATHER_STRONG verb ("threaten", not "batter").
assert.equal(
  classifyArticle({ title: "California storms threaten Rose Parade in Pasadena", description: "Rain could dampen the New Year's Day parade.", category: "Technology" }),
  "Politics & World",
);
assert.equal(
  classifyArticle({ title: "Storms and heavy rain hit California coast", description: "", category: "Technology" }),
  "Politics & World",
);
// Genuine tech story mentioning weather stays Technology.
assert.equal(
  classifyArticle({ title: "iPhone weather app adds storm alerts with AI", description: "", category: "Technology" }),
  "Technology",
);
// Dark subpage reload: stored preference must be read before the html
// attribute Astryx clobbers with the server snapshot on hydration.
const lib = readFileSync("src/lib/theme.ts", "utf8");
const getThemeBody = lib.slice(lib.indexOf("export function getTheme"), lib.indexOf("export function applyTheme"));
assert.ok(
  getThemeBody.indexOf("localStorage.getItem") < getThemeBody.indexOf("dataset.theme"),
  "getTheme must prefer stored preference over data-theme attribute",
);
const providers = readFileSync("src/app/providers.tsx", "utf8");
assert.match(providers, /applyTheme\(mode,false\)/, "Providers re-asserts theme after mount");
console.log("dark-subpage-weather.test.ts passed");
