import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
 return { name:"Digital Daily — Curated Global News", short_name:"Digital Daily", description:"India + world in a 5-minute daily briefing.", start_url:"/", display:"standalone", background_color:"#F7F6F2", theme_color:"#141413",
  icons:[{src:"/favicon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"}],
  shortcuts:[{name:"Briefing",url:"/"},{name:"Saved",url:"/bookmarks"},{name:"Search",url:"/search"}] };
}
