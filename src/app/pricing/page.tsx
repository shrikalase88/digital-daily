import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";
import WaitlistForm from "@/components/waitlist-form";
import ProPreview from "@/components/pro-preview";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";

export const metadata: Metadata = { title: "Pricing — Digital Daily Pro (Waitlist)", description: "Digital Daily is free today. Join the Pro waitlist for alerts, audio briefing and cross-device saved stories." };

export default function PricingPage() {
  return (
    <main className="min-h-screen text-[#1d1d1f] dd-rise">
      <div className="mx-auto max-w-5xl px-4 py-12 min-[390px]:px-4 sm:px-6 sm:py-16">
        <Link href="/" className="mb-8 inline-flex text-sm text-zinc-600 hover:text-[#1d1d1f]">← Back to Home</Link><span className="float-right"><ThemeToggle/></span>
        <h1 className="font-[family-name:var(--font-editorial)] text-3xl font-bold">Pricing</h1>
        <p className="mt-2 text-sm text-zinc-600">Digital Daily is <strong>free today</strong>. Pro is planned, not live — no payment is taken on this page.</p>
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          <Card padding={6}><h2 className="font-semibold">Free</h2><p className="mt-1 text-2xl font-bold">₹0</p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-600"><li>Daily curated feed + 12-story Briefing</li><li>Markets, weather &amp; scores Pulse</li><li>Saved stories on this device</li></ul></Card>
          <section className="editorial-surface rounded-2xl p-6 border-2 border-[#1d1d1f]">
            <h2 className="font-semibold">Pro <Badge label="Waitlist" variant="info" /></h2>
            <p className="mt-1 text-2xl font-bold">₹149<span className="text-sm font-medium text-zinc-500">/month indicative</span></p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-600"><li>Follow topics, tickers &amp; teams with alerts</li><li>Audio morning + evening briefing</li><li>Cross-device saved stories with folders</li><li>Ad-free, archive search, “why it matters”</li></ul>
          </section>
          <section className="editorial-surface rounded-2xl p-6">
            <h2 className="font-semibold">B2B <Badge label="Pilot" variant="neutral" /></h2>
            <p className="mt-1 text-2xl font-bold">Custom</p>
            <ul className="mt-4 space-y-2 text-sm text-zinc-600"><li>Briefing on your site, in your brand</li><li>Custom source mix + sponsor slot</li><li>API, SLA &amp; support by contract</li><li><a className="underline" href="/developers">How the pilot works</a> · <a className="underline" href="/embed">See the preview</a></li></ul>
          </section>
        </div>
        <ProPreview />
        <section className="editorial-surface rounded-2xl p-6 mt-6">
          <h2 className="font-semibold mb-1">Join the Pro waitlist</h2>
          <p className="text-xs text-zinc-600 mb-4">Early-access pricing will be confirmed at launch. Joining costs nothing and takes no card.</p>
          <WaitlistForm />
        </section>
        <p className="mt-6 text-xs text-zinc-500">Commercial-ready draft: follow/alerts/audio/ad-free preview work on this device today; cross-device sync uses a manual sync code until accounts launch. Paid launch remains subject to publisher rights review, payment/refund/GST terms and a configured email provider — no charge until then. B2B pilot preview: see /embed.</p>
      </div>
    </main>
  );
}
