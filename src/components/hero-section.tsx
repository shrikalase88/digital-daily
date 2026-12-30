"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { Article } from "@/lib/types";
import { timeAgo, formatAbsolute, useIsMounted } from "@/lib/utils";
import { getCategoryTheme } from "@/lib/themes";

export default function HeroSection({featured,trending}:{featured:Article[];trending:Article[]}){
 const mounted=useIsMounted(); const reduce=useReducedMotion();
 const [failed,setFailed]=useState<Record<string,boolean>>({});
 const [active,setActive]=useState(0); const rail=useRef<HTMLDivElement>(null);
 if(!featured.length) return null;
 const go=(dir:number)=>{const el=rail.current;if(!el)return;el.scrollBy({left:dir*el.clientWidth*.92,behavior:reduce?"auto":"smooth"})};
 return <section className="dd-hero-glow mb-10" aria-label="Lead stories and top briefing">
  <div className="grid gap-5 lg:grid-cols-12">
   <div className="relative lg:col-span-8">
    <div ref={rail} onScroll={e=>{const el=e.currentTarget;setActive(Math.round(el.scrollLeft/Math.max(1,el.clientWidth*.92)))}} className="dd-snap no-scrollbar rounded-[28px]" aria-label="Swipe featured stories">
     {featured.map((a,i)=>{const t=getCategoryTheme(a.category);const show=a.imageUrl&&!failed[a.id];
      return <motion.article key={a.id} initial={reduce?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:i*.07,duration:.55,ease:[.22,1,.36,1]}} className="group relative min-h-[400px] w-[min(92%,560px)] min-[390px]:min-h-[430px] shrink-0 overflow-hidden rounded-[28px] bg-zinc-950 text-white shadow-2xl shadow-zinc-950/25 sm:min-h-[500px] lg:w-full">
       <a href={`/story/${a.id}`} className="absolute inset-0 z-20" aria-label={a.title}/>
       {show?<Image src={a.imageUrl!} alt="" fill priority={i===0} sizes="(max-width:1024px) 92vw,66vw" onError={()=>setFailed(f=>({...f,[a.id]:true}))} className="object-cover opacity-90 transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"/>:<div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,#7c3aed,transparent_45%),radial-gradient(circle_at_90%_20%,#0891b2,transparent_40%),linear-gradient(145deg,#18181b,#090d13)]"/>}
       <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/5"/>
       <div className="relative z-10 flex min-h-[430px] flex-col justify-end p-6 sm:min-h-[500px] sm:p-9">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[.16em]"><span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur-md ring-1 ring-white/25">{t.shortLabel}</span><span className="rounded-full bg-black/30 px-3 py-1 normal-case tracking-normal backdrop-blur-md">{a.source}</span><span className="font-mono normal-case tracking-normal text-white/75">{mounted?`${timeAgo(a.publishedAt)} · ${formatAbsolute(a.publishedAt)}`:"now"}</span></div>
        <h1 className="max-w-3xl font-[family-name:var(--font-editorial)] dd-hero-title text-[1.8rem] font-bold leading-[1.04] tracking-tight sm:text-5xl">{a.title}</h1>
        {a.description&&<p className="mt-4 line-clamp-2 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">{a.description}</p>}
        <span className="mt-6 inline-flex w-fit items-center gap-1.5 dd-on-dark dd-touch rounded-full px-4 py-2 text-xs font-bold transition group-hover:gap-2.5">Read briefing <ArrowUpRight size={14}/></span>
       </div>
      </motion.article>})}
    </div>
    {featured.length>1&&<div className="mt-3 flex items-center justify-between px-1"><div className="flex gap-1.5" aria-hidden="true">{featured.map((a,i)=><span key={a.id} className={`h-1.5 rounded-full transition-all duration-300 ${i===active?"w-7 bg-violet-700":"w-1.5 bg-zinc-400/50"}`}/>)}</div><div className="flex gap-2"><button onClick={()=>go(-1)} aria-label="Previous featured story" className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white/80 backdrop-blur"><ChevronLeft size={16}/></button><button onClick={()=>go(1)} aria-label="Next featured story" className="grid h-11 w-11 place-items-center rounded-full border border-black/10 bg-white/80 backdrop-blur"><ChevronRight size={16}/></button></div></div>}
   </div>
   <aside className="editorial-surface rounded-[28px] p-5 sm:p-6 lg:col-span-4">
    <div className="mb-2 flex items-center justify-between border-b border-black/[0.08] pb-4"><h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.18em] text-zinc-500"><Sparkles size={14} className="text-violet-700"/>Top Briefing</h2><span className="rounded-full bg-violet-700/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-violet-700">Latest {Math.min(5,trending.length)}</span></div>
    <div className="divide-y divide-black/[0.06]">{trending.slice(0,5).map((a,i)=>{const t=getCategoryTheme(a.category);return <motion.a key={a.id+i} href={`/story/${a.id}`} initial={reduce?false:{opacity:0,x:14}} animate={{opacity:1,x:0}} transition={{delay:.12+i*.06}} className="group flex gap-3.5 py-3.5"><span className="font-[family-name:var(--font-editorial)] text-2xl font-black leading-none text-zinc-300 transition group-hover:text-violet-700">{String(i+1).padStart(2,"0")}</span><span><span className="mb-1 flex flex-wrap gap-1.5 text-[10px]"><b className={`uppercase tracking-wider ${t.accentText}`}>{t.shortLabel}</b><span className="text-zinc-500">{a.source} · {mounted?timeAgo(a.publishedAt):"now"}</span></span><span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-[#141413]">{a.title}</span></span></motion.a>})}</div>
   </aside>
  </div>
 </section>;
}
