import type { NextConfig } from "next";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The site (10 Dec 2026) IS the mock pages: static files under public/site/<family>/, each answered at its
 * address by a rewrite (the address stays /scada; no redirect). ONE list says which file answers which address:
 * _newsite/site-map.json - the page lanes' checker (serve-site.mjs) and app/sitemap.ts read the same file.
 * An address the site does not know gets public/site/404/index.html with the status 404 (app/[...unknown]/route.ts).
 */
const SITE_MAP: Record<string, string> = JSON.parse(
  readFileSync(join(import.meta.dirname, "_newsite", "site-map.json"), "utf8"),
);
// the translated pages (16 Dec 2026): /fr, /ar, /de, /es + the path -> the page file, written by _newsite/i18n-build.py
const I18N_MAP_FILE = join(import.meta.dirname, "_newsite", "site-map-i18n.json");
const I18N_MAP: Record<string, string> = existsSync(I18N_MAP_FILE) ? JSON.parse(readFileSync(I18N_MAP_FILE, "utf8")) : {};

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  
  
  outputFileTracingRoot: import.meta.dirname,
  // the 404 route reads its page from public/ at run time: make sure the file travels with the function
  outputFileTracingIncludes: {
    "/\\[\\.\\.\\.unknown\\]": ["./public/site/404/index.html"],
  },
  // `next dev` writes a "This is NOT the Next.js you know" block into the repo's CLAUDE.md and re-adds
  // it on every run. That file is this project's own instruction file, read first by every
  // session: a tool does not get to edit it. Opt out (Next reads `agentRules !== false`).
  agentRules: false,
  // Every image is our own file under public/assets (scripts/sync-assets.mjs): no remote patterns,
  // no third-party host, nothing to allow-list. AVIF first, then WebP (D17: Vercel Pro, fra1).
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 768, 1024, 1200, 1440, 1920],
  },
  // The old pages' addresses (10 Dec 2026): Platform, Why SOP and the partner pages left the site; the two partner
  // pages that have a "Who it's for" page go there, the rest to Home. /en was the default locale's prefix.
  
  async redirects() {
    return [
      { source: "/build", destination: "/build-with-you", permanent: true },
      { source: "/for/data-center", destination: "/for/data-centres", permanent: true },
      { source: "/crew", destination: "/build-with-you", permanent: true },
      { source: "/eps", destination: "/mes", permanent: true },
      { source: "/ai", destination: "/platform", permanent: true },
      { source: "/scada-mes", destination: "/platform", permanent: true },
      { source: "/capabilities", destination: "/platform", permanent: true },
      { source: "/ems", destination: "/mes", permanent: true },
      { source: "/why-sop", destination: "/platform", permanent: true },
      { source: "/partners", destination: "/for", permanent: true },
      { source: "/partners/system-integrators", destination: "/for/system-integrators", permanent: true },
      { source: "/partners/machine-builders", destination: "/for/machine-builders", permanent: true },
      { source: "/partners/erp-vendors", destination: "/", permanent: true },
      { source: "/partners/ai-startups", destination: "/", permanent: true },
      { source: "/for/data-centers", destination: "/for/data-centres", permanent: true },
      { source: "/factory-owners", destination: "/for/plant-managers", permanent: true },
      { source: "/more-projects", destination: "/for/system-integrators", permanent: true },
      { source: "/remote-operations", destination: "/for/remote-sites", permanent: true },
      { source: "/for/small-factories", destination: "/for/factories", permanent: true },
      { source: "/existing-bms", destination: "/for/buildings", permanent: true },
      { source: "/energy-sites", destination: "/for/energy", permanent: true },
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ].flatMap((r) => /^\/en\b/.test(r.source) ? [r] : [r, { ...r, source: "/:lang(fr|de|es|it|ar)" + r.source, destination: r.destination === "/" ? "/:lang" : "/:lang" + r.destination }]);
  },
  // beforeFiles: checked before public/ and every route, so nothing else can answer these addresses first
  async rewrites() {
    return {
      beforeFiles: Object.entries({ ...SITE_MAP, ...I18N_MAP }).map(([source, file]) => ({ source, destination: "/" + file })),
      afterFiles: [],
      fallback: [],
    };
  },
  // The site loads nothing from anywhere else: fonts, images and scripts are ours. The one exception is
  // Cloudflare's Turnstile widget (D19) and Cloudflare Web Analytics (D20), both named here explicitly.
  async headers() {
    // 16 Dec 2026: Google's tag (analytics + Ads conversions, _newsite/consent.js) is allowed; it loads only once seo.json carries IDs.
    // Google's regional sites (www.google.<country>) carry the audience beacon: listed for the countries we target.
    const googleRegional = "https://www.google.com.sa https://www.google.ae https://www.google.com.lb https://www.google.dz https://www.google.com.eg https://www.google.com.qa https://www.google.com.kw https://www.google.com.om https://www.google.com.bh https://www.google.jo https://www.google.iq https://www.google.co.ma https://www.google.tn https://www.google.fr https://www.google.de https://www.google.es https://www.google.it https://www.google.nl https://www.google.be https://www.google.ch https://www.google.at https://www.google.co.uk https://www.google.ca https://www.google.com.au https://www.google.com.ng https://www.google.com.tr https://www.google.pt https://www.google.pl https://www.google.se";
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com https://*.googletagmanager.com https://www.googleadservices.com https://www.google.com https://googleads.g.doubleclick.net",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://googleads.g.doubleclick.net https://*.g.doubleclick.net https://www.google.com https://*.google.com " + googleRegional,
      "font-src 'self'",
      "connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.google.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://*.doubleclick.net https://analytics.google.com " + googleRegional,
      "frame-src 'self' https://challenges.cloudflare.com https://td.doubleclick.net https://www.googletagmanager.com",
      "form-action 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
    ].join("; ");
    // The pages' own files keep their names from the mocks (no hash in them): a font never changes in place, so it
    // is cached for a year; css, js and pictures for a day (then served while refreshed for a week), so a fix
    // reaches a returning visitor the next day instead of next year.
    const day = "public, max-age=86400, stale-while-revalidate=604800";
    const year = "public, max-age=31536000, immutable";
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/night/:kind(i|f)/:file*",
        headers: [{ key: "Cache-Control", value: year }],
      },
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: year }],
      },
      {
        source: "/site/:family/fonts/:file*",
        headers: [{ key: "Cache-Control", value: year }],
      },
      {
        source: "/site/:family/:kind(css|js|img)/:file*",
        headers: [{ key: "Cache-Control", value: day }],
      },
      {
        source: "/site/chrome/:file*",
        headers: [{ key: "Cache-Control", value: day }],
      },
    ];
  },
};

export default config;
