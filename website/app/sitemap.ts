import type { MetadataRoute } from "next";
import SITE_MAP from "@/_newsite/site-map.json";
import SITE_MAP_I18N from "@/_newsite/site-map-i18n.json";
import SEO from "@/_newsite/seo.json";

const base = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.sacsit.com").replace(/\/$/, "");
const pages = SEO.pages as Record<string, { noindex?: boolean }>;
const i18n = SITE_MAP_I18N as Record<string, string>;
const LANGS = ["fr", "de", "es", "it", "ar"];
const inLang = (lang: string, path: string) => "/" + lang + (path === "/" ? "" : path);

/** The site's addresses, from the one list next.config's rewrites read (_newsite/site-map.json) and the translated ones
 *  (_newsite/site-map-i18n.json, 16 Dec 2026), each with its language alternates; noindex pages left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const out: MetadataRoute.Sitemap = [];
  for (const path of Object.keys(SITE_MAP)) {
    if (pages[path]?.noindex) continue;
    const langs = LANGS.filter((l) => inLang(l, path) in i18n);
    const languages: Record<string, string> = { en: base() + path };
    for (const l of langs) languages[l] = base() + inLang(l, path);
    const priority = path === "/" ? 1 : path.startsWith("/for/") ? 0.9 : 0.8;
    for (const url of [path, ...langs.map((l) => inLang(l, path))]) {
      out.push({ url: base() + url, lastModified: now, changeFrequency: "monthly", priority, alternates: langs.length ? { languages } : undefined });
    }
  }
  return out;
}
