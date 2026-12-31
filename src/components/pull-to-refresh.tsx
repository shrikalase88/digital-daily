"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";

const THRESHOLD = 72;

/** Mobile pull-to-refresh for the landing page: only engages at scroll top,
 *  locks to vertical pulls, shows a glass indicator, reloads the feed. */
export default function PullToRefresh({ onRefresh, children }: {
  onRefresh: () => Promise<void>; children: ReactNode;
}) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const locked = useRef(false);
  const pullRef = useRef(0);

  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      if (refreshing || window.scrollY > 0 || e.touches.length !== 1) { start.current = null; return; }
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      locked.current = false;
    };
    const onMove = (e: TouchEvent) => {
      if (!start.current || refreshing) return;
      const dx = e.touches[0].clientX - start.current.x;
      const dy = e.touches[0].clientY - start.current.y;
      if (!locked.current) {
        if (Math.abs(dx) > Math.abs(dy) || dy < 0) { start.current = null; return; }
        if (dy > 8) locked.current = true; else return;
      }
      if (window.scrollY > 0) { start.current = null; pullRef.current = 0; setPull(0); return; }
      e.preventDefault(); // we own this gesture now; no native overscroll/reload
      pullRef.current = Math.min(dy * 0.5, 96);
      setPull(pullRef.current);
    };
    const onEnd = async () => {
      if (!start.current) return;
      start.current = null;
      if (pullRef.current >= THRESHOLD / 1.5) {
        setRefreshing(true); setPull(48);
        try { await onRefresh(); } finally {
          setRefreshing(false); pullRef.current = 0; setPull(0);
        }
      } else { pullRef.current = 0; setPull(0); }
    };
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
    };
  }, [onRefresh, refreshing]);

  const ready = pull >= THRESHOLD / 1.5;
  return (
    <>
      <div aria-live="polite" className="dd-pull-indicator pointer-events-none fixed left-1/2 top-20 z-[90] -translate-x-1/2"
        style={{ opacity: pull > 4 || refreshing ? 1 : 0, transform: `translate(-50%, ${pull - 16}px)`, transition: pull === 0 ? "opacity .2s, transform .2s" : undefined }}>
        <div className="flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg editorial-surface">
          <RefreshCw size={14} className={refreshing ? "animate-spin" : undefined}
            style={{ transform: refreshing ? undefined : `rotate(${Math.min(pull * 3, 180)}deg)` }} />
          {refreshing ? "Refreshing…" : ready ? "Release to refresh" : "Pull to refresh"}
        </div>
      </div>
      <div style={{ transform: pull ? `translateY(${pull}px)` : undefined, transition: pull === 0 ? "transform .25s ease" : undefined }}>
        {children}
      </div>
    </>
  );
}
