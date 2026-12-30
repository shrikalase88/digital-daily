import type { Metadata } from "next";
import Link from "next/link"; import Image from "next/image"; import { notFound } from "next/navigation";
import Navbar from "@/components/navbar"; import Footer from "@/components/footer"; import NewsCard from "@/components/news-card";
import { getNewsCached } from "@/lib/news-cache"; import { accessLabel, relatedStories, whyItMatters, CATEGORY_SLUGS } from "@/lib/classify";
export const dynamic="force-dynamic";
async function find(id:string){const {articles}=await getNewsCached().catch(()=>({articles:[]}));return {articles,a:articles.find(x=>x.id===id)}}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;const {a}=await find(id);return a?{title:a.title,description:a.description||whyItMatters(a),alternates:{canonical:`/story/${id}`},openGraph:{title:a.title,description:a.description,images:a.imageUrl?[a.imageUrl]:undefined,type:"article"}}:{title:"Story not found"}}
export default async function StoryPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params; const {articles,a}=await find(id); if(!a)notFound();
 const rel=relatedStories(a,articles);
 const jsonLd={"@context":"https://schema.org","@type":"NewsArticle",headline:a.title,datePublished:a.publishedAt,author:{"@type":"Organization",name:a.source},publisher:{"@type":"Organization",name:"Digital Daily"},url:a.url};
 return <div className="min-h-screen pb-mobile-dock"><Navbar activeCategory={a.category}/>
 <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
 <Link href={`/section/${CATEGORY_SLUGS[a.category]}`} className="text-xs text-zinc-600">← {a.category}</Link>
 <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{a.source} · {new Date(a.publishedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST · {accessLabel(a.source)}</p>
 <h1 className="mt-2 font-[family-name:var(--font-editorial)] text-3xl font-bold leading-tight">{a.title}</h1>
 {a.imageUrl&&<div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-2xl bg-[#f5f5f7]"><Image src={a.imageUrl} alt={a.title} fill sizes="(max-width:768px) 100vw, 768px" className="object-cover"/></div>}
 <section className="editorial-surface mt-6 rounded-2xl p-5"><h2 className="text-sm font-semibold">Summary</h2><p className="mt-2 text-sm leading-relaxed text-zinc-700">{a.description||"No summary was provided in the publisher feed."}</p>
 <h2 className="mt-5 text-sm font-semibold">Why it matters</h2><p className="mt-2 text-sm leading-relaxed text-zinc-700">{whyItMatters(a)}</p>
 <p className="mt-4 text-[11px] text-zinc-500">Headline/summary/image belong to {a.source}. Digital Daily does not reproduce the full article.</p>
 <a href={a.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-lg bg-[#1d1d1f] px-4 py-2.5 text-sm font-medium text-white">Read full story at {a.source} ↗</a></section>
 {rel.length>0&&<><h2 className="mt-8 font-[family-name:var(--font-editorial)] text-xl font-bold">Related stories</h2><div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">{rel.map(x=><NewsCard key={x.id} article={x}/>)}</div></>}
 </main><Footer/></div>}
