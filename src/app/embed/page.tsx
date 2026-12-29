import type { Metadata } from "next"; import Link from "next/link";
export const metadata:Metadata={title:"Embed & B2B briefing widget",description:"White-label Digital Daily briefing widget for RIAs, brokers, intranets and community apps."};
export default function EmbedPage(){const code=`<iframe src="https://digital-daily.vercel.app/widget" width="100%" height="520" loading="lazy" title="Digital Daily briefing"></iframe>`;
 return <main className="min-h-screen bg-[#F7F6F2]"><div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
 <Link href="/" className="text-sm text-zinc-600">← Home</Link><h1 className="mt-4 font-[family-name:var(--font-editorial)] text-3xl font-bold">Embed the daily briefing</h1>
 <p className="mt-2 text-sm text-zinc-600">For RIAs, brokers, resident/community apps, colleges and company intranets. Custom source mix, branding, sponsor slot and SLA are pilot terms — subject to publisher rights review before commercial redistribution.</p>
 <div className="mt-6 grid gap-4 md:grid-cols-2"><section className="editorial-surface rounded-2xl p-5"><h2 className="font-semibold">Live sample</h2><iframe src="/widget" title="Digital Daily briefing sample" className="mt-3 h-[520px] w-full rounded-xl border border-black/10 bg-white" loading="lazy"/></section>
 <section className="editorial-surface rounded-2xl p-5"><h2 className="font-semibold">Install</h2><pre className="mt-3 overflow-x-auto rounded-xl bg-[#141413] p-4 text-[11px] text-white">{code}</pre>
 <ul className="mt-4 space-y-1.5 text-sm text-zinc-600"><li>• 12-story briefing, source + time on every item</li><li>• Markets/weather Pulse available in pilot</li><li>• Labelled sponsor slot, no hidden ads</li><li>• Pilot pricing on request; no self-serve billing yet</li></ul>
 <Link href="/contact" className="mt-5 inline-flex rounded-lg bg-[#141413] px-4 py-2.5 text-sm text-white">Request pilot</Link></section></div></div></main>}
