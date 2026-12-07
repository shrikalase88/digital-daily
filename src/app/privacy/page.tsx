import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Digital Daily news aggregator.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#141413]">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-600 transition-colors hover:text-[#141413]"
        >
          <span>←</span>
          <span>Back to Home</span>
        </Link>

        <div className="editorial-surface rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="space-y-2">
            <h1 className="font-[family-name:var(--font-editorial)] text-3xl font-bold tracking-tight text-[#141413]">
              Privacy Policy
            </h1>
            <p className="text-xs text-zinc-500 font-mono">
              Effective Date: June 15, 2026
            </p>
          </div>

          <p className="text-sm leading-relaxed text-zinc-600">
            Welcome to Digital Daily. We value your privacy and are committed to
            keeping your browsing experience transparent, secure, and clean. This
            Privacy Policy outlines how our platform operates regarding user data.
          </p>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#141413]">
              1. No Personal Data Collection
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Digital Daily is built as a zero-data, one-stop aggregation platform.
              We do not require account registration, we do not deploy user tracking
              databases, and we do not collect, store, or sell your personal
              information.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#141413]">
              2. Cookies and Local Storage
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Our application may use minimal local storage or functional browser
              cookies purely to optimize your experience, such as saving your layout
              view choices, saved bookmarks, weather city preferences, or active
              category filtering. This data never leaves your device.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#141413]">
              3. Third-Party Links &amp; External Sites
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Our website displays news snippets, headlines, and thumbnail images
              sourced via public RSS feeds from external news publishers. When you
              click on any news card link to read a full article, you are redirected
              to that external publisher&apos;s website. We have no control over,
              and assume no responsibility for, the privacy policies, tracking
              mechanisms, or cookie structures of third-party platforms.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#141413]">
              4. Contact Information
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              For any questions regarding this privacy policy, you can reach out
              directly via email to:
            </p>
            <ul className="ml-4 space-y-1 text-sm text-zinc-600">
              <li>
                <span className="text-zinc-500">Data Controller:</span>{" "}
                Shrikant Kalase
              </li>
              <li>
                <span className="text-zinc-500">Email:</span>{" "}
                shrikalase88@gmail.com
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
