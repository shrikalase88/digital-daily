import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// 8-point spacing: tokens 4/8/16/24/32/48/64, utilities only 1/2/4/6/8/12/16 (x4px)
const css = readFileSync("src/app/globals.css", "utf8");
for (const t of ["--space-1:4px", "--space-2:8px", "--space-4:16px", "--space-6:24px", "--space-8:32px", "--space-12:48px", "--space-16:64px"])
  assert.ok(css.includes(t), `spacing token ${t}`);
assert.ok(css.includes("main section{padding:var(--space-4)") && css.includes("padding:var(--space-6)"), "section 8pt padding");
assert.ok(css.includes('nav[aria-label="News categories"] button{min-height:var(--space-12)'), "pills 48px");

const allowed = new Set(["0", "1", "2", "4", "6", "8", "12", "16"]);
const spacingRe = /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y)-(\d+(?:\.\d+)?)\b/g;
function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : []);
}
for (const file of walk("src")) {
  for (const m of readFileSync(file, "utf8").matchAll(spacingRe))
    assert.ok(allowed.has(m[1]), `${file}: off-grid spacing ${m[0]}`);
}
console.log("8-point spacing checks passed");

// Liquid Glass: translucency, blur/saturate/brightness, specular edge, fallbacks
assert.ok(css.includes("--glass-sheen") && css.includes("--glass-specular"), "liquid glass sheen + specular");
assert.ok(css.includes("blur(24px) saturate(1.6) brightness(1.04)"), "liquid glass blur");
assert.ok(css.includes("background:var(--glass-sheen),var(--glass-panel)"), "glass layered background");
assert.ok(css.includes("prefers-reduced-transparency") && css.includes("@supports not"), "glass fallbacks");
console.log("liquid glass checks passed");

// Type scale: Inter UI / Newsreader display, size+leading+tracking per step
for (const t of ["--text-xs:.75rem", "--text-sm:.875rem", "--text-base:1rem", "--text-lg:1.125rem", "--text-xl:1.25rem", "--text-2xl:1.5rem", "--text-3xl:2rem", "--text-4xl:2.5rem"])
  assert.ok(css.includes(t), `type token ${t}`);
assert.ok(css.includes("--text-2xl--line-height:2rem") && css.includes("--text-3xl--letter-spacing:-.02em"), "leading + tracking");
assert.ok(css.includes("h1,h2{font-family:var(--font-editorial);font-weight:600"), "Newsreader display hierarchy");
assert.ok(css.includes("body{font-size:var(--text-base);line-height:1.5"), "Inter body base");
console.log("type scale checks passed");
