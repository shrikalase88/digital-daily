import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegister from "@/components/pwa-register";
import { Providers } from "./providers";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digital-daily.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [{media:"(prefers-color-scheme: light)",color:"#fbfbfd"},{media:"(prefers-color-scheme: dark)",color:"#000000"}],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Digital Daily — Curated Global News",
    template: "%s | Digital Daily",
  },
  description:
    "Curated journalism from 29 sources worldwide across World, Technology, Markets, and Sports.",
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
      "Curated journalism from 29 sources worldwide across World, Technology, Markets, and Sports.",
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
    description: "Curated journalism from 29 sources worldwide.",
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
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full font-sans">
        <script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem('digital-daily-theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}`}} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm">Skip to content</a>
        <Providers><div id="main-content">{children}</div></Providers>
        <PwaRegister />
      </body>
    </html>
  );
}
