"use client";
import { useState } from "react";
const TABS = [
  { id: "alerts", label: "Alerts", title: "Follow topics, tickers & teams", body: "Preview: pick a topic on the home feed today (For You) — Pro adds delivery when a matching story lands, instead of checking manually.", cta: "Try For You on home", href: "/" },
  { id: "audio", label: "Audio", title: "Morning + evening audio briefing", body: "Preview: the 12-story Briefing already plays aloud on this device. Pro adds scheduled editions and resume across devices.", cta: "Open today's Briefing", href: "/" },
  { id: "saved", label: "Saved", title: "Saved stories, everywhere", body: "Preview: bookmark any story now — it saves on this device with folders and export. Pro syncs it to your other devices with an account.", cta: "See saved stories", href: "/bookmarks" },
  { id: "adfree", label: "Ad-free", title: "No sponsor slot, archive search", body: "Preview: sponsor slots are labelled today and never hidden ads. Pro removes them and searches the full archive, not just today.", cta: "Search the feed", href: "/search" },
] as const;
export default function ProPreview() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("alerts");
  const tab = TABS.find((t) => t.id === active)!;
  return (
    <section className="editorial-surface mt-6 rounded-2xl p-6" aria-label="Interactive Pro preview">
      <h2 className="font-semibold">Try the Pro preview</h2>
      <p className="mt-2 text-xs text-zinc-600">Interactive preview of planned Pro — the free parts work today; delivery, accounts and checkout are not live yet.</p>
      <div className="mt-4 flex flex-wrap gap-4" role="tablist" aria-label="Pro features">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={active === t.id} onClick={() => setActive(t.id)}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${active === t.id ? "dd-pill-active border-[#1d1d1f] bg-[#1d1d1f] text-white" : "dd-pill border-black/10 bg-white/70"}`}>{t.label}</button>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-black/10 p-4">
        <h3 className="font-semibold">{tab.title}</h3>
        <p className="mt-2 text-sm text-zinc-600">{tab.body}</p>
        <a href={tab.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#0066cc] hover:underline">{tab.cta} →</a>
      </div>
    </section>
  );
}
