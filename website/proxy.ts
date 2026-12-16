import { NextResponse, type NextRequest } from "next/server";
import { AI_RE, SCAN_RE, PROBE_PATHS } from "@/lib/blocked-bots";

/**
 * The door (16 Dec 2026): search engines and the Google Ads checker pass; AI crawlers, scanners and site copiers get 403;
 * attackers' probe paths get a bare 404; a request with no User-Agent at all is refused. Rate limits and attack mode
 * live in the Vercel Firewall, not here.
 */
export function proxy(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  const path = request.nextUrl.pathname;
  if (PROBE_PATHS.test(path)) return new NextResponse(null, { status: 404 });
  if (path === "/robots.txt") return NextResponse.next();
  if (!ua.trim() || AI_RE.test(ua) || SCAN_RE.test(ua)) {
    return new NextResponse("Forbidden", { status: 403, headers: { "content-type": "text/plain", "x-robots-tag": "noindex" } });
  }
  // the visitor's country for the cookie bar (consent.js shows it only where a cookie law applies), from Vercel's own header
  const res = NextResponse.next();
  const cc = (request.headers.get("x-vercel-ip-country") ?? "").toUpperCase();
  if (/^[A-Z]{2}$/.test(cc) && request.cookies.get("sop_geo")?.value !== cc) {
    res.cookies.set("sop_geo", cc, { path: "/", maxAge: 86400, sameSite: "lax", secure: true });
  }
  return res;
}

export const config = {
  // pages and routes only: the pictures, fonts, styles and scripts are served straight
  matcher: ["/((?!_next/static|_next/image|fonts/|[^?]*\\.(?:css|js(?!on)|webp|png|jpe?g|gif|svg|ico|woff2?|ttf|mp4|webm|map)).*)"],
};
