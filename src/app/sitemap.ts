import type { MetadataRoute } from "next";
import { CATEGORY_SLUGS } from "@/lib/classify";
export default function sitemap(): MetadataRoute.Sitemap {
 const base=process.env.NEXT_PUBLIC_SITE_URL||"https://digital-daily.vercel.app";
 const paths=["","/pricing","/about","/embed","/developers","/methodology","/status","/search","/contact","/privacy","/terms",...Object.values(CATEGORY_SLUGS).map(s=>`/section/${s}`)];
 return paths.map(p=>({url:`${base}${p}`,changeFrequency:p===""?"hourly":"daily",priority:p===""?1:0.7}));
}
