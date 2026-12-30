"use client";
import { useEffect, useMemo, useState } from "react";
import type { Article } from "@/lib/types";
import { FOLLOW_SUGGESTIONS, usePreferences } from "@/hooks/use-preferences";
import NewsCard from "./news-card";
import AudioBriefing from "./audio-briefing";
export default function ForYou({articles}:{articles:Article[]}){
  const {prefs,toggleFollow,update,exportSyncCode,importSyncCode}=usePreferences();
  const [custom,setCustom]=useState(""); const [syncMsg,setSyncMsg]=useState("");
  const matched=useMemo(()=>articles.filter(a=>prefs.follows.some(f=>(a.title+" "+a.description+" "+a.category).toLowerCase().includes(f.toLowerCase()))).slice(0,4),[articles,prefs.follows]);
  useEffect(()=>{ if(!prefs.alertsEnabled||!("Notification" in window)||Notification.permission!=="granted"||matched.length===0)return;
    const key="digital-daily-alerted"; const seen=new Set(JSON.parse(localStorage.getItem(key)||"[]")); const fresh=matched.filter(a=>!seen.has(a.id));
    fresh.slice(0,2).forEach(a=>{try{new Notification("Digital Daily: "+a.title,{body:a.source+" · "+a.category})}catch{}});
    if(fresh.length)localStorage.setItem(key,JSON.stringify([...seen,...fresh.map(a=>a.id)].slice(-200)));
  },[matched,prefs.alertsEnabled]);
  const enableAlerts=async()=>{ if(!("Notification" in window)){setSyncMsg("Browser notifications are not supported here.");return;}
    const p=await Notification.requestPermission(); update({alertsEnabled:p==="granted"}); setSyncMsg(p==="granted"?"Alerts on for followed topics while this browser allows notifications. Background push needs a push provider account.":"Notification permission was not granted."); };
  return <section aria-label="For you" className="editorial-surface mb-10 overflow-hidden rounded-[28px] p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-[family-name:var(--font-editorial)] text-2xl font-bold">For <span className="dd-gradient-text">You</span></h2>
    <p className="text-xs text-zinc-600">Follow topics/tickers/teams on this device. No account yet — use a sync code to move preferences + saved stories.</p></div>
    <AudioBriefing articles={matched.length?matched:articles}/></div>
    <div className="mt-3 flex flex-wrap gap-1.5">{FOLLOW_SUGGESTIONS.map(t=><button key={t} aria-pressed={prefs.follows.includes(t)} onClick={()=>toggleFollow(t)} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${prefs.follows.includes(t)?"bg-gradient-to-r from-violet-700 to-cyan-600 text-white shadow-lg shadow-violet-600/20":"border border-black/10 bg-white"}`}>{t}</button>)}
    <form onSubmit={e=>{e.preventDefault();if(custom.trim()){toggleFollow(custom.trim());setCustom("")}}} className="flex gap-1"><label className="sr-only" htmlFor="follow-custom">Follow a topic</label><input id="follow-custom" value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Add topic/ticker/team" className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs"/><button className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs">Follow</button></form></div>
    <div className="mt-3 flex flex-wrap gap-2 text-xs">
      <button onClick={enableAlerts} className="rounded-lg border border-black/10 bg-white px-3 py-2">{prefs.alertsEnabled?"Alerts on":"Enable follow alerts"}</button>
      <button onClick={async()=>{await navigator.clipboard.writeText(exportSyncCode());setSyncMsg("Sync code copied. Paste it on another device to import preferences + saved stories.")}} className="rounded-lg border border-black/10 bg-white px-3 py-2">Copy sync code</button>
      <button onClick={()=>{const c=prompt("Paste sync code");if(c)setSyncMsg(importSyncCode(c)?"Imported. Reload to see saved stories.":"That sync code was not valid.")}} className="rounded-lg border border-black/10 bg-white px-3 py-2">Import sync code</button>
      {prefs.adFree&&<button onClick={()=>update({adFree:false})} className="rounded-lg border border-black/10 bg-white px-3 py-2">Show sponsor slot again</button>}
    </div>
    {syncMsg&&<p role="status" className="mt-2 text-xs text-zinc-600">{syncMsg}</p>}
    {matched.length>0?<div className="dd-snap no-scrollbar -mx-5 mt-5 px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 [&>*]:w-[84%] [&>*]:shrink-0 sm:[&>*]:w-auto">{matched.map(a=><NewsCard key={a.id} article={a}/>)}</div>
    :<p className="mt-3 text-xs text-zinc-500">{prefs.follows.length?"No current stories match your follows yet — alerts will check each visit.":"Pick a topic above and your personalised stories will appear here."}</p>}
  </section>;
}
