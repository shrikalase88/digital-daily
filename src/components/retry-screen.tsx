"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
export default function RetryScreen({title="We couldn't load Digital Daily",message="Your connection or our news service interrupted loading.",onRetry}:{title?:string;message?:string;onRetry?:()=>void}){
 const [offline,setOffline]=useState(false);
 useEffect(()=>{const sync=()=>setOffline(!navigator.onLine);sync();addEventListener("online",sync);addEventListener("offline",sync);return()=>{removeEventListener("online",sync);removeEventListener("offline",sync)}},[]);
 return <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-12"><section className="editorial-surface w-full rounded-3xl p-8 text-center" role="alert">
  <p className="font-[family-name:var(--font-editorial)] text-2xl font-bold">Digital Daily</p>
  <h1 className="mt-4 text-xl font-semibold">{offline?"You're offline":title}</h1>
  <p className="mt-2 text-sm leading-relaxed text-zinc-600">{offline?"Check your connection, then retry. Saved stories may still open.":message}</p>
  <div className="mt-6 flex flex-wrap justify-center gap-2">
   <button type="button" onClick={()=>onRetry?onRetry():location.reload()} className="min-h-11 rounded-full bg-[#1d1d1f] px-6 text-sm font-semibold text-white">Retry</button>
   <Link href="/bookmarks" className="inline-flex min-h-11 items-center rounded-full border border-black/10 bg-white px-6 text-sm font-semibold">Saved stories</Link>
  </div></section></main>;
}
