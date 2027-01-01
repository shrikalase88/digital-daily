import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateEmail, waitlistMailto, WAITLIST_NOTIFY_EMAIL } from "../src/lib/email";

const read = (f: string) => readFileSync(f, "utf8");

// Email validation: normalize, valid, invalid, typo suggestion, blocked
assert.deepEqual(validateEmail("  User.Name+tag@Gmail.COM "), { ok: true, email: "user.name+tag@gmail.com" });
assert.equal(validateEmail("plainaddress").ok, false);
assert.equal(validateEmail("a@b").ok, false);
assert.equal(validateEmail("a..b@gmail.com").ok, false);
assert.equal(validateEmail("a@gmail..com").ok, false);
assert.equal(validateEmail("a b@gmail.com").ok, false);
assert.equal(validateEmail("a@example.com").ok, false);
assert.equal(validateEmail(`${"a".repeat(65)}@gmail.com`).ok, false);
const typo = validateEmail("shrikant@gmial.com");
assert.equal(typo.ok, false);
if (!typo.ok) assert.equal(typo.suggestion, "shrikant@gmail.com");
assert.equal(WAITLIST_NOTIFY_EMAIL, "shrikalase88@gmail.com");
assert.match(waitlistMailto("fan@gmail.com"), /^mailto:shrikalase88@gmail\.com\?subject=/);
assert.match(decodeURIComponent(waitlistMailto("fan@gmail.com")), /My email: fan@gmail\.com/);

// Sponsor at bottom of landing, preview only, no code exposure anywhere user-facing
const home = read("src/components/home-client.tsx");
assert.ok(home.indexOf("<SponsorSlot />") > home.indexOf("CategorySection"), "sponsor after news sections");
assert.ok(home.indexOf("<SponsorSlot />") < home.indexOf("<Footer />"), "sponsor before footer");
for (const f of [
  "src/components/sponsor-slot.tsx", "src/components/embed-controls.tsx",
  "src/app/embed/page.tsx", "src/app/developers/page.tsx",
  "src/app/pricing/page.tsx", "src/app/status/page.tsx",
]) {
  const src = read(f);
  assert.doesNotMatch(src, /<iframe|demo key|install code|dd_demo|EMBED_ALLOWED_ORIGINS|Book \/ embed/i, f);
}
assert.match(read("src/components/sponsor-slot.tsx"), /Preview only/);
assert.match(read("src/components/embed-controls.tsx"), /nothing for anyone to misuse/);

// Weather minimal: no forecast list, sunrise, AQI, humidity/wind clutter
const weather = read("src/components/weather-widget.tsx");
assert.doesNotMatch(weather, /sunrise|AQI|hourly|Humidity|Wind|Feels like|Open-Meteo/i);
assert.match(weather, /Today \{today\.min\}/);
assert.match(weather, /Auto \(approx\.\)/);

// Waitlist: shared validation, aria, honeypot, author notification, honest fallback
const form = read("src/components/waitlist-form.tsx");
assert.match(form, /validateEmail/);
assert.match(form, /aria-invalid/);
assert.match(form, /aria-describedby/);
assert.match(form, /role="alert"/);
assert.match(form, /honeypot/i);
assert.match(form, /Email my interest/);
const route = read("src/app/api/waitlist/route.ts");
assert.match(route, /validateEmail\(body\.email\)/);
assert.match(route, /WAITLIST_NOTIFY_EMAIL/);
assert.match(route, /reply_to: email/);
assert.match(route, /RESEND_API_KEY/);
assert.match(route, /status: 503/);
assert.match(read(".env.example"), /WAITLIST_NOTIFY_EMAIL=shrikalase88@gmail\.com/);

// Briefing: adjacent preload, directional spring, reduced motion
const modal = read("src/components/story-viewer-modal.tsx");
assert.match(modal, /Preload adjacent thumbnails/);
assert.match(modal, /new window\.Image\(\)/);
assert.match(modal, /preload-\$\{a\.id\}/);
assert.match(modal, /direction \* 32/);
assert.match(modal, /bounce: 0, duration: 0\.38/);
assert.match(modal, /useReducedMotion/);
assert.match(modal, /goTo\(idx\)/);

// Apple polish layer
const css = read("src/app/globals.css");
assert.match(css, /Apple-design polish/);
assert.match(css, /button:active,a:active,\[role="button"\]:active\{transform:scale\(\.97\)\}/);
assert.match(css, /prefers-contrast:more/);

console.log("apple-polish.test.ts passed");
