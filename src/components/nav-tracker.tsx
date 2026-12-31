"use client";
import { useEffect } from "react";
import { INTERNAL_NAV_KEY, scrollKey } from "@/lib/navigation";

/**
 * In-app navigation bookkeeping: marks internal navigations (so Back knows
 * history.back() is safe) and saves/restores scroll position per URL so
 * browser Back/Forward returns to the exact feed position.
 */
export default function NavTracker() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    let ticking = false;
    const saveScroll = () => {
      try { sessionStorage.setItem(scrollKey(location.pathname + location.search), String(window.scrollY)); } catch { /* ignore */ }
    };
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => { ticking = false; saveScroll(); });
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      try {
        const url = new URL(a.href);
        if (url.origin !== location.origin) return;
        saveScroll();
        sessionStorage.setItem(INTERNAL_NAV_KEY, "1");
      } catch { /* ignore */ }
    };
    const onPop = () => {
      try {
        const y = Number(sessionStorage.getItem(scrollKey(location.pathname + location.search)) ?? 0);
        // Wait for the restored view to render before scrolling.
        requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
      } catch { /* ignore */ }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    window.addEventListener("pagehide", saveScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pagehide", saveScroll);
    };
  }, []);
  return null;
}
