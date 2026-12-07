import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://digital-daily.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0B0B0D",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Digital Daily — Curated Global News",
    template: "%s | Digital Daily",
  },
  description:
    "Curated live journalism from 29 trusted sources worldwide across World, Technology, Markets, and Sports.",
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
      "Curated live journalism from 29 trusted sources worldwide across World, Technology, Markets, and Sports.",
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
    description: "Curated live journalism from 29 trusted sources worldwide.",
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
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full bg-[#0B0B0D] font-sans text-[#F4F4F5] selection:bg-white/20 selection:text-white">
        {children}
      </body>
    </html>
  );
}
