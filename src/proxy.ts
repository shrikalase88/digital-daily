import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (robots.txt, sitemap.xml, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Security headers for all responses
  const response = NextResponse.next();

  // Prevent clickjacking everywhere except the embeddable widget,
  // where CSP frame-ancestors (EMBED_ALLOWED_ORIGINS) is the allowlist.
  if (pathname !== "/widget") response.headers.set("X-Frame-Options", "DENY");
  else response.headers.delete("X-Frame-Options");
  
  // Prevent MIME type sniffing
  response.headers.set("X-Content-Type-Options", "nosniff");
  
  // XSS Protection
  response.headers.set("X-XSS-Protection", "1; mode=block");
  
  // Control referrer information
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  
  // Feature policy / Permissions policy
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self), payment=()"
  );

  // DNS prefetch control for privacy
  response.headers.set("DNS-Prefetch-Control", "on");

  // Cache control for non-API pages (API routes set their own Cache-Control)
  if (pathname === "/") {
    response.headers.set(
      "Cache-Control",
      "public, max-age=0, s-maxage=120, stale-while-revalidate=300"
    );
  } else if (!pathname.startsWith("/api/")) {
    response.headers.set(
      "Cache-Control",
      "public, max-age=3600, stale-while-revalidate=86400"
    );
  }

  // Remove Server header (Next.js already does this with poweredByHeader: false)
  response.headers.delete("Server");

  return response;
}