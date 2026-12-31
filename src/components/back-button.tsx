"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { INTERNAL_NAV_KEY, shouldUseHistoryBack } from "@/lib/navigation";

export default function BackButton({ label = "Back to news" }: { label?: string }) {
  const router = useRouter();
  return (
    <div className="sticky top-16 z-40 -mx-1 mb-2 flex justify-start py-2">
      <button
        type="button"
        aria-label={label}
        onClick={() => {
          let internalNav = false;
          try { internalNav = sessionStorage.getItem(INTERNAL_NAV_KEY) === "1"; } catch { /* ignore */ }
          if (shouldUseHistoryBack({ internalNav, referrer: document.referrer, origin: location.origin })) {
            router.back();
          } else {
            router.push("/");
          }
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#1d1d1f] bg-[#1d1d1f] px-4 text-sm font-semibold text-white shadow-lg transition-transform active:scale-[0.98]"
      >
        <ArrowLeft size={17} strokeWidth={2.5} aria-hidden="true" />
        {label}
      </button>
    </div>
  );
}
