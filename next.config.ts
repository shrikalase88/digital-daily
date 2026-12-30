import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https:;
  font-src 'self' data:;
  connect-src 'self' ws: wss: https://api.open-meteo.com https://nominatim.openstreetmap.org https://sportscore.com https://ip-api.com https://news.google.com;
  frame-src 'self';
  media-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
`;

// Development: skip CSP so Turbopack HMR & dynamic style injection work freely.
// Production: apply the full strict policy.
const productionHeaders = [
  {
    key: "Content-Security-Policy",
    value: cspHeader.replace(/\s{2,}/g, " ").trim(),
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const embedOrigins = (process.env.EMBED_ALLOWED_ORIGINS || "*").split(",").map((s)=>s.trim()).filter(Boolean).join(" ");
const widgetCsp = cspHeader.replace("frame-ancestors 'none';", `frame-ancestors ${embedOrigins};`).replace(/\s{2,}/g," ").trim();
const widgetHeaders = [
  { key: "Content-Security-Policy", value: widgetCsp },
  // No X-Frame-Options on /widget: CSP frame-ancestors is the allowlist control.
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=600" },
];
const developmentHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
    // High performance modern formats
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7 days edge caching
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [32, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
  },
  turbopack: {
    root: __dirname,
  },
  // Enable compression
  compress: true,
  // Power by header
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/((?!widget$|widget/).*)",
        headers: isDev ? developmentHeaders : productionHeaders,
      },
      { source: "/widget", headers: widgetHeaders },
      // Cache images
      {
        source: "/:path*.(jpg|jpeg|png|gif|ico|svg|webp|avif)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // API caching for news
      {
        source: "/api/news",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      // API caching for sports
      {
        source: "/api/sports/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=120",
          },
        ],
      },
      // API caching for weather
      {
        source: "/api/weather",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
