import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
 const base=process.env.NEXT_PUBLIC_SITE_URL||"https://digital-daily.vercel.app";
 return { rules:{userAgent:"*",allow:"/",disallow:["/api/","/widget"]}, sitemap:`${base}/sitemap.xml` };
}
