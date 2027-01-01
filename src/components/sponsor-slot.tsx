"use client";
import Link from "next/link";
import { usePreferences } from "@/hooks/use-preferences";

/**
 * Bottom-of-page sponsor preview. Visual mock only — no embed code,
 * keys, or install instructions are ever shown to visitors.
 * Setup is handled privately during pilot onboarding.
 */
export default function SponsorSlot() {
  const { prefs, update } = usePreferences();
  if (prefs.adFree) return null;
  return (
    <aside aria-label="Sponsored preview" className="editorial-surface mt-8 rounded-3xl p-4 sm:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 md:grid-cols-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-zinc-500">
            Sponsored · Presented by
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-editorial)] text-2xl font-semibold tracking-tight text-[#1d1d1f]">
            One calm partner message, clearly labelled.
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
            A single sponsor placement at the end of the briefing — never
            interrupting the news. This is how it will look.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link href="/embed" className="inline-flex min-h-11 items-center rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">
              See the preview
            </Link>
            <Link href="/contact" className="inline-flex min-h-11 items-center text-sm font-medium text-[#0066cc] hover:underline">
              Enquire about sponsorship
            </Link>
          </div>
          <button onClick={() => update({ adFree: true })} className="mt-2 min-h-11 text-xs text-zinc-500 underline">
            Preview ad-free (Pro)
          </button>
        </div>

        {/* Visual preview mock — an image-like rendering, not live code */}
        <div aria-hidden="true" className="min-w-0 rounded-3xl border border-black/[0.08] bg-white/70 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-[.14em] text-zinc-500">Digital Daily</span>
            <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-amber-800">Sponsored</span>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-2 w-3/4 rounded-full bg-zinc-200" />
            <div className="h-2 w-1/2 rounded-full bg-zinc-200" />
          </div>
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-amber-50 to-rose-50 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-zinc-500">Presented by your brand</p>
            <p className="mt-2 font-[family-name:var(--font-editorial)] text-lg font-semibold leading-snug text-[#1d1d1f]">
              Your message, in one quiet card.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              Labelled, unhurried, and easy to skip.
            </p>
            <span className="mt-4 inline-flex rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white">Learn more</span>
          </div>
          <p className="mt-4 text-[10px] text-zinc-500">Preview only · final placement confirmed in pilot onboarding</p>
        </div>
      </div>
    </aside>
  );
}
