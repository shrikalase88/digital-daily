import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/navbar"; import Footer from "@/components/footer"; import NewsCard from "@/components/news-card";
import { getNewsCached } from "@/lib/news-cache"; import { categoryFromSlug } from "@/lib/classify";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const c=categoryFromSlug(slug);return c?{title:`${c} news`,description:`Latest ${c} headlines with source and publish time.`,alternates:{canonical:`/section/${slug}`}}:{title:"Section not found"}}
export default async function SectionPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{edition?:string;q?:string}>}){
 const {slug}=await params; const sp=await searchParams; const cat=categoryFromSlug(slug); if(!cat)notFound();
 const {articles,updatedAt}=await getNewsCached().catch(()=>({articles:[],updatedAt:new Date().toISOString()}));
 let list=articles.filter(a=>a.category===cat);
 if(sp.edition)list=list.filter(a=>a.region===sp.edition);
 if(sp.q){const q=sp.q.toLowerCase();list=list.filter(a=>(a.title+a.description+a.source).toLowerCase().includes(q))}
 list=[...list].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
 return <div className="min-h-screen pb-mobile-dock"><Navbar activeCategory={cat}/>
 <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><Link href="/" className="text-xs text-zinc-600">← Top Stories</Link>
 <h1 className="mt-2 font-[family-name:var(--font-editorial)] text-3xl font-bold">{cat}{sp.edition?` · ${sp.edition} edition`:""}</h1>
 <p className="mt-1 text-xs text-zinc-600">{list.length} stories · updated {new Date(updatedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST · shareable URL</p>
 <nav aria-label="Editions" className="mt-4 flex flex-wrap gap-2 text-xs">{["","India","USA","Europe","Global"].map(e=><Link key={e||"all"} href={`/section/${slug}${e?`?edition=${e}`:""}`} className="rounded-full border border-black/10 bg-white px-3 py-1.5">{e||"All editions"}</Link>)}</nav>
 {list.length?<div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map(a=><NewsCard key={a.id} article={a}/>)}</div>
 :<p className="editorial-surface mt-6 rounded-2xl p-10 text-center text-sm text-zinc-600">No stories in this section/edition right now. <Link className="underline" href={`/section/${slug}`}>View all editions</Link></p>}
 </main><Footer/></div>}
