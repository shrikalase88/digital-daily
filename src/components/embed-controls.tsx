"use client";
import { useState } from "react";
import Link from "next/link";
import { FEED_SOURCES } from "@/lib/sources";

const CATS = ["", "Technology", "Politics & World", "Finance & Corporate", "Sports"];
const SAMPLE: Record<string, string[]> = {
  "": ["Markets steady as investors await earnings", "Monsoon update: what to expect this week", "India clinch a thriller in the final over"],
  Technology: ["New AI models get faster — and smaller", "The phone camera feature you will actually use", "Security update: patch these apps today"],
  "Politics & World": ["Summit ends with a trade agreement", "City metro expansion gets final approval", "Election commission announces poll dates"],
  "Finance & Corporate": ["Banks report steady credit growth", "Startups raise fresh funding this quarter", "What the rate decision means for loans"],
  Sports: ["India clinch a thriller in the final over", "Grand prix qualifying: full grid", "Transfer window: the moves that matter"],
};

/**
 * Preview-only configurator. Visitors see how the briefing will look;
 * no embed code, keys, or install details are exposed. Setup happens
 * privately in pilot onboarding after rights/contract checks.
 */
export default function EmbedControls() {
  const [category, setCategory] = useState("");
  const [source, setSource] = useState("");
  const [quality, setQuality] = useState(true);
  const [limit, setLimit] = useState(5);
  const headlines = SAMPLE[category] ?? SAMPLE[""];
  const rows = Array.from({ length: Math.min(limit, 8) }, (_, i) => headlines[i % headlines.length]);

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 min-h-11 w-full rounded-2xl border border-black/10 p-4">
            <option value="">All categories</option>
            {CATS.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
          </select></label>
        <label className="text-sm font-medium">Source mix
          <select value={source} onChange={(e) => setSource(e.target.value)} className="mt-2 min-h-11 w-full rounded-2xl border border-black/10 p-4">
            <option value="">All 31 sources</option>
            {FEED_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={quality} onChange={(e) => setQuality(e.target.checked)} />
          Quality filter (no clickbait or profanity)
        </label>
        <label className="text-sm font-medium">Stories shown: {limit}
          <input type="range" min={3} max={8} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="min-h-11 w-full" /></label>
      </div>

      {/* Visual preview mock — how it looks, not how it is installed */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-black/[0.08] bg-white/70 shadow-sm" aria-label="Briefing preview">
        <div className="flex items-center gap-2 border-b border-black/[0.06] px-4 py-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-zinc-300" />
          <span className="h-2 w-2 rounded-full bg-zinc-300" />
          <span className="h-2 w-2 rounded-full bg-zinc-300" />
          <span className="ml-2 text-xs text-zinc-500">Your website · preview</span>
        </div>
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-[family-name:var(--font-editorial)] text-xl font-semibold text-[#1d1d1f]">Daily Briefing</p>
            <p className="text-xs text-zinc-500">{category || "All categories"}{source ? ` · ${source}` : ""}{quality ? " · quality filtered" : ""}</p>
          </div>
          <ul className="mt-4 divide-y divide-black/[0.06]">
            {rows.map((h, i) => (
              <li key={i} className="flex min-w-0 items-center gap-4 py-2">
                <span aria-hidden="true" className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-rose-100 text-xs font-semibold text-zinc-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium leading-snug text-[#1d1d1f]">{h}</span>
                  <span className="mt-1 block text-xs text-zinc-500">Source and publish time on every story</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-amber-50 to-rose-50 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-zinc-500">Sponsored · Presented by your brand</p>
            <p className="mt-1 text-sm font-medium text-[#1d1d1f]">One labelled partner message, at the end.</p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-zinc-600">
        This preview shows the experience only. Installation details are
        shared privately during pilot onboarding, after publisher-rights and
        contract checks — nothing to copy, and nothing for anyone to misuse.
      </p>
      <div className="mt-4 flex flex-wrap gap-4">
        <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">
          Request a pilot
        </Link>
        <Link href="/developers" className="inline-flex min-h-11 items-center text-sm font-medium text-[#0066cc] hover:underline">
          How the pilot works
        </Link>
      </div>
    </div>
  );
}
