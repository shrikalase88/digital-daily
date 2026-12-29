"use client";
import { useEffect, useState } from "react";
import { Pause, Play, Square } from "lucide-react";
import type { Article } from "@/lib/types";
import { whyItMatters } from "@/lib/classify";
export default function AudioBriefing({articles}:{articles:Article[]}){
  const [state,setState]=useState<"idle"|"playing"|"paused">("idle"); const supported=typeof window!=="undefined" && "speechSynthesis" in window;
  useEffect(()=>()=>{window.speechSynthesis?.cancel()},[]);
  if(!supported) return <p className="text-xs text-zinc-500">Audio briefing is not supported in this browser.</p>;
  const play=()=>{ if(state==="paused"){window.speechSynthesis.resume();setState("playing");return;}
    window.speechSynthesis.cancel();
    const text=`Digital Daily briefing. ${articles.slice(0,12).map((a,i)=>`Story ${i+1}. ${a.title}. ${whyItMatters(a)}`).join(" ")}`;
    const u=new SpeechSynthesisUtterance(text); u.lang="en-IN"; u.rate=1; u.onend=()=>setState("idle"); u.onerror=()=>setState("idle");
    window.speechSynthesis.speak(u); setState("playing"); };
  return <div className="flex items-center gap-2">
    <button onClick={play} className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-2 text-xs font-medium text-white">{state==="playing"?<Pause size={13}/>:<Play size={13}/>} {state==="paused"?"Resume audio briefing":"Listen to briefing"}</button>
    {state==="playing"&&<button onClick={()=>{window.speechSynthesis.pause();setState("paused")}} className="rounded-lg border border-black/10 bg-white px-3 py-2 text-xs">Pause</button>}
    {state!=="idle"&&<button onClick={()=>{window.speechSynthesis.cancel();setState("idle")}} className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-3 py-2 text-xs"><Square size={12}/> Stop</button>}
  </div>;
}
