"use client";
import Image from "next/image";
import { useState } from "react";
import type { Article } from "@/lib/types";
import { timeAgo, formatAbsolute, useIsMounted } from "@/lib/utils";
import { getCategoryTheme } from "@/lib/themes";
import ArticleThumbnail from "./article-thumbnail";

function Meta({a,mounted}:{a:Article;mounted:boolean}){
 const t=getCategoryTheme(a.category);
 return <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500"><span className={`font-semibold uppercase tracking-[.08em] ${t.accentText}`}>{t.shortLabel}</span><span aria-hidden="true">·</span><span className="font-medium text-zinc-700">{a.source}</span><span aria-hidden="true">·</span><time>{mounted?`${timeAgo(a.publishedAt)} · ${formatAbsolute(a.publishedAt)}`:"now"}</time></p>;
}
export default function HeroSection({featured,trending}:{featured:Article[];trending:Article[]}){
 const mounted=useIsMounted(); const [failed,setFailed]=useState<Record<string,boolean>>({});
 if(!featured.length)return null;
 const [lead,...secondary]=featured;
 const show=lead.imageUrl&&!failed[lead.id];
 return <section className="mb-12" aria-label="Lead stories and top briefing">
  <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:gap-12">
   <article className="min-w-0 lg:col-span-8">
    <a href={`/story/${lead.id}`} className="group block">
     {show?<div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#f5f5f7]"><Image src={lead.imageUrl!} alt="" fill priority sizes="(max-width:1024px) 100vw, 820px" onError={()=>setFailed(f=>({...f,[lead.id]:true}))} className="object-cover"/></div>:<ArticleThumbnail article={lead} label className="aspect-[16/9] w-full rounded-2xl" sizes="(max-width:1024px) 100vw, 820px"/>}
     <div className="pt-6">
      <Meta a={lead} mounted={mounted}/>
      <h1 className="mt-2 max-w-3xl font-[family-name:var(--font-editorial)] text-[1.75rem] font-bold leading-[1.12] tracking-[-.02em] text-[#1d1d1f] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 min-[390px]:text-[2rem] sm:text-[2.625rem] sm:leading-[1.08]">{lead.title}</h1>
      {lead.description&&<p className="mt-4 line-clamp-3 max-w-2xl text-[15px] leading-relaxed text-zinc-600 sm:text-base">{lead.description}</p>}
     </div>
    </a>
    {secondary.length>0&&<div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 border-t border-black/[0.08] pt-6 sm:grid-cols-3 sm:gap-6">
     {secondary.slice(0,3).map(a=><article key={a.id} className="min-w-0"><a href={`/story/${a.id}`} className="group flex gap-4 sm:block"><ArticleThumbnail article={a} className="aspect-[4/3] w-[104px] rounded-xl sm:aspect-[16/10] sm:w-full" sizes="(max-width:640px) 104px, 260px"/><span className="min-w-0 sm:mt-4 sm:block"><Meta a={a} mounted={mounted}/><h2 className="mt-2 line-clamp-3 text-[15px] font-semibold leading-snug tracking-[-.01em] text-[#1d1d1f] group-hover:underline group-hover:underline-offset-4">{a.title}</h2></span></a></article>)}
    </div>}
   </article>
   <aside className="min-w-0 lg:col-span-4" aria-label="Top briefing">
    <div className="border-t-2 border-[#1d1d1f] pt-4 lg:border-t-0 lg:pt-0">
     <h2 className="text-xs font-semibold uppercase tracking-[.12em] text-zinc-500">Top Briefing</h2>
     <div className="mt-2 divide-y divide-black/[0.08]">
      {trending.slice(0,5).map((a,i)=><a key={a.id+i} href={`/story/${a.id}`} className="group flex gap-4 py-4">
       <span className="w-4 shrink-0 pt-1 text-sm font-semibold tabular-nums text-zinc-400">{i+1}</span>
       <span className="min-w-0 flex-1"><Meta a={a} mounted={mounted}/><span className="mt-1 line-clamp-2 block text-[15px] font-semibold leading-snug text-[#1d1d1f] group-hover:underline group-hover:underline-offset-4">{a.title}</span></span>
       <ArticleThumbnail article={a} className="h-16 w-[76px] shrink-0 rounded-lg min-[390px]:h-[66px] min-[390px]:w-[88px]" sizes="88px"/>
      </a>)}
     </div>
    </div>
   </aside>
  </div>
 </section>;
}
