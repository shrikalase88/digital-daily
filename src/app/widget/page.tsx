import { getNewsCached } from "@/lib/news-cache";
export const dynamic="force-dynamic";
export default async function WidgetPage(){const {articles,updatedAt}=await getNewsCached().catch(()=>({articles:[],updatedAt:new Date().toISOString()}));
 const top=[...articles].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,12);
 return <main className="bg-white p-4 text-[#141413]"><h1 className="font-[family-name:var(--font-editorial)] text-lg font-bold">Digital Daily briefing</h1>
 <p className="text-[11px] text-zinc-500">Updated {new Date(updatedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST · headlines link to publishers</p>
 <ol className="mt-3 space-y-3">{top.map(a=><li key={a.id} className="border-b border-black/[0.06] pb-2"><a href={a.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium leading-snug">{a.title}</a><p className="text-[11px] text-zinc-500">{a.source} · {a.category}</p></li>)}</ol>
 <p className="mt-3 text-[10px] text-zinc-500">Sponsored slot available · Powered by Digital Daily</p></main>}
