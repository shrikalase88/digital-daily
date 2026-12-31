import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegister from "@/components/pwa-register";
import { Providers } from "./providers";
import { Inter, Newsreader } from "next/font/google";
const inter=Inter({subsets:["latin"],variable:"--font-inter",display:"swap"});
const newsreader=Newsreader({subsets:["latin"],variable:"--font-newsreader",display:"swap",style:["normal","italic"]});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digital-daily.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [{media:"(prefers-color-scheme: light)",color:"#fbfbfd"},{media:"(prefers-color-scheme: dark)",color:"#111113"}],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Digital Daily — Curated Global News",
    template: "%s | Digital Daily",
  },
  description:
    "Curated journalism from 31 sources worldwide across World, Technology, Markets, and Sports.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Digital Daily",
    title: "Digital Daily — Curated Global News",
    description:
      "Curated journalism from 31 sources worldwide across World, Technology, Markets, and Sports.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Digital Daily — Curated Global News",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Daily — Curated Global News",
    description: "Curated journalism from 31 sources worldwide.",
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${inter.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <body className="min-h-full font-sans" style={{background:"#fbfbfd"}}>
        <style dangerouslySetInnerHTML={{__html:`html,body{background:#fbfbfd}html[data-theme=dark],html[data-theme=dark] body{background:#111113}@media(prefers-color-scheme:dark){html:not([data-theme]),html:not([data-theme]) body{background:#111113}}`}} /><script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem('digital-daily-theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;document.documentElement.style.background=t==='dark'?'#111113':'#fbfbfd';document.body.style.background=document.documentElement.style.background}catch(e){document.documentElement.dataset.theme='light'}`}} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm">Skip to content</a>
        <Providers><div id="main-content">{children}</div></Providers>
        <PwaRegister />
      </body>
    </html>
  );
}
