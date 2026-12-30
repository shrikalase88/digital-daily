import type { Metadata } from "next"; import Link from "next/link";
import Navbar from "@/components/navbar"; import Footer from "@/components/footer"; import NewsCard from "@/components/news-card";
import { getNewsCached } from "@/lib/news-cache";
export const dynamic="force-dynamic"; export const metadata:Metadata={title:"Search",description:"Search today's Digital Daily feed."};
export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string}>}){
 const {q=""}=await searchParams; const {articles}=await getNewsCached().catch(()=>({articles:[]}));
 const query=q.trim().toLowerCase(); const list=query?articles.filter(a=>(a.title+" "+a.description+" "+a.source+" "+a.category).toLowerCase().includes(query)).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)):[];
 const trending=["India","Markets","AI","Cricket","Sensex"];
 return <div className="min-h-screen pb-mobile-dock"><Navbar/><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
 <h1 className="font-[family-name:var(--font-editorial)] text-3xl font-bold">Search</h1>
 <form className="mt-4 flex gap-2" action="/search"><label className="sr-only" htmlFor="q">Search stories</label><input id="q" name="q" defaultValue={q} placeholder="Search topics, tickers, teams…" className="flex-1 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm"/><button className="rounded-lg bg-[#1d1d1f] px-4 py-2.5 text-sm text-white">Search</button></form>
 <p className="mt-3 flex flex-wrap gap-2 text-xs">Trending:{trending.map(t=><Link key={t} href={`/search?q=${t}`} className="rounded-full border border-black/10 bg-white px-3 py-1">{t}</Link>)}</p>
 {query&&<p className="mt-4 text-xs text-zinc-600">{list.length} result{list.length===1?"":"s"} for “{q}” in today&apos;s feed. Older stories you have seen are also searchable from the home search archive on this device.</p>}
 {query&&list.length===0&&<p className="editorial-surface mt-6 rounded-2xl p-10 text-center text-sm">No stories match “{q}”. Try a shorter term.</p>}
 <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map(a=><NewsCard key={a.id} article={a}/>)}</div>
 </main><Footer/></div>}
