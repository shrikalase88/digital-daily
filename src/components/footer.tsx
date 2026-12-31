import Link from "next/link";
import { CATEGORIES } from "@/lib/types";
import { FEED_SOURCES, FEED_SOURCE_COUNT } from "@/lib/sources";
import { CATEGORY_SLUGS } from "@/lib/classify";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-black/[0.08] bg-[#f5f5f7]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-4 py-12 pb-[calc(3rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="font-[family-name:var(--font-editorial)] text-lg font-bold tracking-tight text-[#1d1d1f]">
              Digital Daily
            </span>
            <p className="mt-4 text-xs leading-relaxed text-zinc-600">
              Curated journalism from {FEED_SOURCE_COUNT} sources worldwide across
              Politics &amp; World, Technology, Finance &amp; Corporate, and Sports.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Sections
            </h4>
            <ul className="space-y-2">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/section/${CATEGORY_SLUGS[cat]}`}
                    className="text-xs text-zinc-600 transition-colors hover:text-[#1d1d1f]"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Wire Sources
            </h4>
            <ul className="grid grid-cols-1 gap-2 text-xs text-zinc-600 min-[390px]:grid-cols-2">
              {FEED_SOURCES.map((s) => (
                <li key={s} className="min-w-0 break-words">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              About
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                { label: "About & Editorial", href: "/about" },
                { label: "Pricing / Pro Waitlist", href: "/pricing" },
                { label: "Embed / B2B Widget", href: "/embed" },
                { label: "Developers / API", href: "/developers" },
                { label: "Data Methodology", href: "/methodology" },
                { label: "Status", href: "/status" },
                { label: "Search", href: "/search" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
                { label: "Contact", href: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-zinc-600 transition-colors hover:text-[#1d1d1f]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-black/[0.07] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p>Digital Daily &copy; {new Date().getFullYear()}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
            <span>Weather via Open-Meteo</span>
            <span>·</span>
            <span>Markets via Yahoo Finance (BSE/NSE reference)</span>
            <span>·</span>
            <a
              href="https://sportscore.com/"
              rel="dofollow"
              title="Sports data by SportScore"
              className="text-zinc-600 hover:text-[#1d1d1f] transition-colors"
            >
              Sports via SportScore
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
