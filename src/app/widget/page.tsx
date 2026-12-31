import { getNewsCached } from "@/lib/news-cache";
import ArticleThumbnail from "@/components/article-thumbnail";
import { isQualityStory } from "@/lib/classify";
export const dynamic="force-dynamic";
const fmt=(iso:string)=>new Date(iso).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"});
export default async function WidgetPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const sp=await searchParams; const one=(k:string,d="")=>{const v=sp[k];return (Array.isArray(v)?v[0]:v)||d};
 const brand=one("brand","Digital Daily").slice(0,40); const accent=/^#[0-9a-fA-F]{6}$/.test(one("accent"))?one("accent"):"#1d1d1f";
 const theme=one("theme")==="dark"; const category=one("category"); const source=one("source"); const quality=one("quality","1")!=="0"; const limit=Math.min(20,Math.max(3,parseInt(one("limit","12"))||12));
 const {articles,updatedAt}=await getNewsCached().catch(()=>({articles:[],updatedAt:new Date().toISOString()}));
 const top=[...articles].filter(a=>(!category||a.category.toLowerCase()===category.toLowerCase())&&(!source||a.source.toLowerCase()===source.toLowerCase())&&(!quality||isQualityStory(a))).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,limit);
 return <main className={theme?"bg-[#1d1d1f] p-4 text-white":"bg-white p-4 text-[#1d1d1f]"}>
  <h1 className="text-lg font-bold" style={{color:accent}}>{brand} briefing</h1>
  <p className="text-[11px] opacity-60">Updated {fmt(updatedAt)} IST · headlines open 60-second summaries on Digital Daily · source + publish time on every item</p>
  {top.length===0?<p className="mt-4 text-sm opacity-70">No stories available for this configuration right now.</p>:
  <ol className="mt-4 space-y-4">{top.map(a=><li key={a.id} className="border-b border-black/10 pb-4">
   <a href={`/story/${a.id}`} target="_blank" rel="noopener noreferrer" className="group flex gap-4">
   <span className="min-w-0 flex-1"><span className="line-clamp-2 text-sm font-medium leading-snug group-hover:underline">{a.title}</span>
   <span className="mt-1 block text-[11px] opacity-60">{a.source} · {a.category} · {fmt(a.publishedAt)} IST</span></span>
   <ArticleThumbnail article={a} className="aspect-[4/3] w-[72px] rounded-lg" sizes="72px"/></a></li>)}</ol>}
  <p className="mt-4 text-[10px] opacity-60">Sponsored slot available · Powered by Digital Daily · Pilot subject to publisher rights</p></main>}
