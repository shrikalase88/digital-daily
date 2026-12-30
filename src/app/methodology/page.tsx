import type {Metadata} from "next"; import Link from "next/link"; import {FEED_SOURCES,FEED_SOURCE_COUNT} from "@/lib/sources";
export const metadata:Metadata={title:"Data methodology — Digital Daily",description:"How Digital Daily deduplicates, classifies, timestamps and validates news and market data."};
export default function Page(){return <main className="min-h-screen bg-[#fbfbfd]"><div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-6"><Link href="/about" className="text-sm text-zinc-600">← About</Link>
<h1 className="text-3xl font-bold font-[family-name:var(--font-editorial)]">Data methodology</h1>
{[["Sources",`${FEED_SOURCE_COUNT} publisher RSS feeds: ${FEED_SOURCES.join(" · ")}. The source filter, footer and this page read one shared list, so counts cannot diverge.`],
["Deduplication","Canonical URL (tracking parameters stripped) plus normalised title. Lead, Briefing and sections exclude already-shown stories; Briefing caps two stories per category."],
["Classification","Feed section first, strong keyword override second (for example football out of Technology, Sensex/earnings into Finance). Overrides are unit-tested."],
["Timestamps","Relative plus absolute IST publish time on cards, Briefing, reader and widget. Market/weather/scores carry per-series as-of times."],
["Market validation","Sanity ranges per instrument, change caps, future-date rejection, EUR/USD cross-rate check, stale labelling after 3 hours. Implausible series are withheld and counted, never silently replaced."],
["Corrections","Errors and publisher removal requests via Contact; removal actioned within 48 hours. No original reporting is claimed; headlines open an internal 60-second summary built only from the publisher feed headline/snippet; the original article is linked secondarily and no facts are added beyond the feed."]].map(([t,d])=><section key={t} className="editorial-surface rounded-2xl p-5"><h2 className="font-semibold">{t}</h2><p className="mt-1 text-sm leading-relaxed text-zinc-600">{d}</p></section>)}
</div></main>}
