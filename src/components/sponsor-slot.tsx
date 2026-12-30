"use client";
import { usePreferences } from "@/hooks/use-preferences";
export default function SponsorSlot(){
  const {prefs,update}=usePreferences();
  if(prefs.adFree) return null;
  return <aside aria-label="Sponsored" className="mb-8 rounded-2xl border border-dashed border-black/15 bg-white/60 p-4 text-center">
    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">Sponsored · Presented by</p>
    <p className="mt-1 text-sm text-zinc-600">Your sponsor slot — one labelled partner message in the daily briefing. <a className="underline" href="/embed">Book / embed</a></p>
    <button onClick={()=>update({adFree:true})} className="mt-2 text-[11px] text-zinc-500 underline">Preview ad-free (Pro)</button>
  </aside>;
}
