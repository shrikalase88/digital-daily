"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Square } from "lucide-react";
import type { Article } from "@/lib/types";
import { whyItMatters } from "@/lib/classify";
export default function AudioBriefing({articles}:{articles:Article[]}){
 const [state,setState]=useState<"idle"|"playing"|"paused"|"error">("idle"); const [idx,setIdx]=useState(0); const [msg,setMsg]=useState("");
 const queue=useRef<string[]>([]); const supported=typeof window!=="undefined"&&"speechSynthesis" in window;
 const total=Math.min(12,articles.length);
 useEffect(()=>()=>{window.speechSynthesis?.cancel()},[]);
 if(!supported) return <p className="text-xs text-zinc-500" role="status">Audio briefing is not supported in this browser — read the 12-story Briefing instead.</p>;
 const speakNext=(i:number)=>{
   if(i>=queue.current.length){setState("idle");setIdx(0);setMsg("Briefing finished.");return;}
   setIdx(i); const u=new SpeechSynthesisUtterance(queue.current[i]); u.lang="en-IN"; u.rate=1;
   const voices=window.speechSynthesis.getVoices(); const v=voices.find(x=>x.lang.startsWith("en-IN"))||voices.find(x=>x.lang.startsWith("en")); if(v)u.voice=v;
   u.onend=()=>speakNext(i+1);
   u.onerror=(e)=>{ if(e.error==="canceled"||e.error==="interrupted")return; setState("error"); setMsg("Audio could not start in this browser. Check sound is on, then try again — or read the Briefing."); };
   window.speechSynthesis.speak(u);
   // Chrome long-utterance stall guard
   window.setTimeout(()=>{if(window.speechSynthesis.speaking&&window.speechSynthesis.paused===false)window.speechSynthesis.resume();},10000);
 };
 const play=()=>{ if(state==="paused"){window.speechSynthesis.resume();setState("playing");return;}
   window.speechSynthesis.cancel(); setMsg("");
   queue.current=[`Digital Daily briefing, ${total} stories.`,...articles.slice(0,total).map((a,i)=>`Story ${i+1} of ${total}, from ${a.source}. ${a.title}. ${whyItMatters(a)}`)];
   setState("playing"); speakNext(0); };
 const stop=()=>{window.speechSynthesis.cancel();setState("idle");setIdx(0);setMsg("Audio stopped.");};
 return <div className="flex flex-wrap items-center gap-2">
  <button onClick={play} aria-label="Listen to briefing" className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-2 text-xs font-medium text-white"><Play size={13}/> {state==="paused"?"Resume audio briefing":"Listen to briefing"}</button>
  {state==="playing"&&<button onClick={()=>{window.speechSynthesis.pause();setState("paused")}} className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-3 py-2 text-xs"><Pause size={12}/> Pause</button>}
  {state!=="idle"&&state!=="error"&&<button onClick={stop} className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-3 py-2 text-xs"><Square size={12}/> Stop</button>}
  {(state==="playing"||state==="paused")&&<span className="text-xs text-zinc-600" role="status">Playing story {Math.max(1,idx)} of {total}</span>}
  <span className="sr-only" aria-live="polite">{msg}</span>{msg&&<span className="text-xs text-zinc-600">{msg}</span>}
 </div>;
}
