import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Every address the site does not know (10 Dec 2026): the new look's 404 page, public/site/404/index.html
 * (built by _newsite/frame/build-404.py), byte for byte, with the status 404.
 *
 * Why a route and not a not-found page: the site is static files now, with no React layout to render a
 * not-found.tsx in. The pages' addresses (next.config rewrites), public/ files, robots, the sitemap and the
 * /api routes are all matched before a catch-all, so only an unknown address ever reaches this one.
 * The file travels with the function through next.config's outputFileTracingIncludes.
 */
export async function GET() {
  const page = await readFile(join(process.cwd(), "public", "site", "404", "index.html"));
  return new Response(new Uint8Array(page), {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
