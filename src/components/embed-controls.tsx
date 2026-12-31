"use client";
import { useMemo, useState } from "react";
import { FEED_SOURCES } from "@/lib/sources";
const CATS = ["", "Technology", "Politics & World", "Finance & Corporate", "Sports"];
export default function EmbedControls() {
  const [category, setCategory] = useState("");
  const [source, setSource] = useState("");
  const [quality, setQuality] = useState(true);
  const [limit, setLimit] = useState(8);
  const [demoKey, setDemoKey] = useState("");
  const src = useMemo(() => {
    const q = new URLSearchParams();
    if (category) q.set("category", category);
    if (source) q.set("source", source);
    q.set("quality", quality ? "1" : "0");
    q.set("limit", String(limit));
    return `/widget?${q.toString()}`;
  }, [category, source, quality, limit]);
  const code = `<iframe src="https://digital-daily.vercel.app${src}" width="100%" height="520" loading="lazy" title="Digital Daily briefing"></iframe>`;
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 p-4">
            <option value="">All categories</option>
            {CATS.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
          </select></label>
        <label className="text-sm font-medium">Source
          <select value={source} onChange={(e) => setSource(e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 p-4">
            <option value="">All 31 sources</option>
            {FEED_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={quality} onChange={(e) => setQuality(e.target.checked)} />
          Quality filter (no clickbait/profanity)
        </label>
        <label className="text-sm font-medium">Stories: {limit}
          <input type="range" min={3} max={20} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="w-full" /></label>
      </div>
      <iframe key={src} src={src} title="Digital Daily briefing sample" className="mt-4 h-[min(520px,70vh)] w-full rounded-xl border border-black/10 bg-white" loading="lazy" />
      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-zinc-950 p-4 text-[11px] text-white">{code}</pre>
      <div className="mt-4 rounded-xl border border-black/10 p-4">
        <h3 className="text-sm font-semibold">Developer sandbox</h3>
        <p className="mt-2 text-xs text-zinc-600">Generate a demo key to try the configuration above. Demo keys are local-only, carry no production access, quota or SLA — production keys are issued in pilot onboarding after rights/contract.</p>
        <button type="button" onClick={() => setDemoKey(`dd_demo_${Math.random().toString(36).slice(2, 10)}`)}
          className="mt-2 min-h-11 rounded-full border border-black/15 bg-white px-4 text-sm font-semibold">Generate demo key</button>
        {demoKey && <p className="mt-2 break-all font-mono text-xs">{demoKey} <span className="text-zinc-500">(demo only)</span></p>}
      </div>
    </div>
  );
}
