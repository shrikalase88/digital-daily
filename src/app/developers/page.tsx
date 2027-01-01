import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: "B2B pilot — Digital Daily",
  description: "How the Digital Daily partner pilot works: preview first, private setup after rights and contract checks.",
};

const steps = [
  ["1 · Preview", "See exactly how the briefing and the single labelled sponsor card will look, in your category and source mix."],
  ["2 · Enquire", "Tell us about your audience. We reply personally — no self-serve signup, and no payment on this site."],
  ["3 · Rights & contract", "Publisher rights, licensing, privacy terms and support expectations are agreed in writing before anything goes live."],
  ["4 · Private setup", "Installation details are shared privately with your team and allowlisted to your site only. Nothing is published here for anyone to copy or misuse."],
];

export default function Page() {
  return (
    <main className="min-h-screen dd-rise text-[#1d1d1f]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <Link href="/embed" className="inline-flex min-h-11 items-center text-sm text-zinc-600">← Preview</Link>
        <span className="float-right"><ThemeToggle /></span>
        <h1 className="mt-4 font-[family-name:var(--font-editorial)] text-3xl font-semibold tracking-tight">The partner pilot, simply.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">
          Digital Daily for RIAs, brokers, intranets and community apps —
          honestly gated. The preview is public; access, billing and
          commercial redistribution start only after publisher rights,
          contracts and support terms are signed. No licence is claimed today.
        </p>

        <section className="editorial-surface mt-6 rounded-3xl p-4 sm:p-6">
          <h2 className="font-semibold">How it works</h2>
          <ol className="mt-4 space-y-4">
            {steps.map(([t, d]) => (
              <li key={t} className="min-w-0">
                <p className="text-sm font-semibold text-[#1d1d1f]">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="editorial-surface mt-6 rounded-3xl p-4 sm:p-6">
          <h2 className="font-semibold">Security &amp; licensing</h2>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-zinc-600">
            <li>Partner placements are allowlisted per customer site, server-side.</li>
            <li>No personal data is collected from your readers by the briefing.</li>
            <li>Publisher RSS and image rights, takedown process and data terms must clear before charging or white-label redistribution.</li>
            <li>Support and availability terms are contractual only once signed — nothing is promised here that is not in writing.</li>
            <li>Data methodology and status are public: <Link className="underline" href="/status">Status</Link> · <Link className="underline" href="/methodology">Methodology</Link>.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">Request a pilot</Link>
            <Link href="/embed" className="inline-flex min-h-11 items-center text-sm font-medium text-[#0066cc] hover:underline">See the preview</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
