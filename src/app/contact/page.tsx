import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ShieldCheck, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Digital Daily news aggregator.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#fbfbfd] text-[#1d1d1f]">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-600 transition-colors hover:text-[#1d1d1f]"
        >
          <span>←</span>
          <span>Back to Home</span>
        </Link>

        <div className="editorial-surface rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="space-y-2">
            <h1 className="font-[family-name:var(--font-editorial)] text-3xl font-bold tracking-tight text-[#1d1d1f]">
              Get in Touch
            </h1>
            <p className="text-sm text-zinc-600 max-w-md">
              Have questions about our aggregation platform, feature suggestions,
              or need an RSS endpoint updated? Drop a line below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="mailto:shrikalase88@gmail.com"
              className="flex items-center gap-4 p-4 border border-black/[0.08] rounded-xl bg-[#fbfbfd] hover:border-black/20 hover:bg-[#f5f5f7] transition-colors group"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-black/[0.08] text-sky-700">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
                  Primary Email
                </p>
                <p className="text-sm text-[#1d1d1f] break-words font-semibold">
                  shrikalase88@gmail.com
                </p>
              </div>
            </a>

            <div className="flex items-center gap-4 p-4 border border-black/[0.08] rounded-xl bg-[#fbfbfd]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-black/[0.08] text-emerald-700">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
                  Platform Owner
                </p>
                <p className="text-sm text-[#1d1d1f] font-semibold">
                  Shrikant Kalase
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 items-start rounded-xl border border-black/[0.08] bg-[#fbfbfd] p-4">
            <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5 text-zinc-700" />
            <div className="text-xs text-zinc-600 leading-relaxed">
              <span className="mb-0.5 block font-semibold text-[#1d1d1f]">
                RSS Aggregator Transparency
              </span>
              Digital Daily acts solely as an indexing platform. We do not modify
              stories, host full-text payloads, or interrupt original publisher
              monetization streams. All attribution credits map directly to source
              publishers.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
