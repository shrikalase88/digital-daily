import type { Metadata } from "next";
import Link from "next/link";
import { FEED_SOURCES, FEED_SOURCE_COUNT } from "@/lib/sources";

export const metadata: Metadata = { title: "About & Editorial — Digital Daily", description: "How Digital Daily curates news, its sources, timestamps and corrections policy." };

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link href="/" className="mb-8 inline-flex text-sm text-zinc-600 hover:text-[#1d1d1f]">← Back to Home</Link>
        <div className="editorial-surface rounded-2xl p-8 sm:p-12 space-y-6">
          <h1 className="font-[family-name:var(--font-editorial)] text-3xl font-bold">About &amp; Editorial</h1>
          <p className="text-sm leading-relaxed text-zinc-600">Digital Daily is a curated news briefing: headlines and short snippets from {FEED_SOURCE_COUNT} publisher RSS feeds, each opening a 60-second summary on Digital Daily, with the original article linked secondarily. We do not claim ownership of publisher content.</p>
          <section><h2 className="font-semibold mb-2">How curation works</h2><p className="text-sm text-zinc-600 leading-relaxed">Stories are deduplicated by canonical URL and normalised title, sorted by publish time, and balanced across sources and sections. Every card shows its source and publish time (relative + IST). Market and weather data are delayed/reference values with as-of times, not live trading data.</p></section>
          <section><h2 className="font-semibold mb-2">Sources ({FEED_SOURCE_COUNT})</h2><p className="text-sm text-zinc-600 leading-relaxed">{FEED_SOURCES.join(" · ")}</p></section>
          <section><h2 className="font-semibold mb-2">Corrections &amp; removal</h2><p className="text-sm text-zinc-600 leading-relaxed">Spotted an error, or are you a publisher who wants a feed removed? Contact us via the <Link href="/contact" className="underline">Contact page</Link>; removal requests are actioned within 48 hours per our Terms.</p></section>
          <section><h2 className="font-semibold mb-2">Commercial status</h2><p className="text-sm text-zinc-600 leading-relaxed">Digital Daily is free today with a commercial-ready Pro waitlist and B2B partner pilot (see <Link href="/pricing" className="underline">Pricing</Link> and <Link href="/embed" className="underline">Partner preview</Link>). No charge, sponsorship sale or commercial redistribution will start until publisher rights review is complete; no publisher licence is claimed.</p></section>
        </div>
      </div>
    </main>
  );
}
