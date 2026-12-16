/**
 * Who may not read the site (16 Dec 2026): AI crawlers and AI assistants' fetchers are refused; the site's readers are the
 * clients the company reaches itself. Search engines stay welcome (Googlebot, Bingbot, the Google Ads checker
 * AdsBot-Google, Applebot, DuckDuckBot, YandexBot). robots.txt asks the polite ones; proxy.ts refuses them (and the
 * scanners and copy tools) at the door.
 */

/** AI crawlers and AI assistants' fetchers: each name is matched as a word in the User-Agent, any case. */
export const AI_BOTS = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot",
  "ClaudeBot", "Claude-Web", "Claude-User", "Claude-SearchBot", "anthropic-ai",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Google-CloudVertexBot", "Applebot-Extended",
  "CCBot", "Bytespider", "meta-externalagent", "meta-externalfetcher", "FacebookBot",
  "Amazonbot", "cohere-ai", "cohere-training-data-crawler", "Diffbot", "YouBot", "MistralAI-User",
  "DeepSeekBot", "PetalBot", "ImagesiftBot", "Omgilibot", "Omgili", "Timpibot", "AI2Bot", "Ai2Bot-Dolma",
  "Kangaroo Bot", "PanguBot", "Scrapy", "img2dataset", "Webzio-Extended", "TikTokSpider", "Brightbot",
];

/** Scanners and site copiers: never a visitor. */
export const SCAN_BOTS = [
  "sqlmap", "nikto", "nmap", "masscan", "zgrab", "nuclei", "wpscan", "acunetix", "netsparker", "dirbuster",
  "gobuster", "ffuf", "feroxbuster", "httrack", "WebCopier", "WebZIP", "SiteSnagger", "Teleport", "MJ12bot",
  "SemrushBot", "AhrefsBot", "DotBot", "BLEXBot", "DataForSeoBot", "SEOkicks", "serpstatbot", "Barkrowler",
];

/** Paths only an attacker asks for on this site (it has no WordPress, no PHP, no dotfiles). */
export const PROBE_PATHS = /^\/(?:\.(?:env|git|svn|hg|aws|ssh|DS_Store|htaccess|htpasswd)|wp-(?:admin|login|content|includes|json)|xmlrpc\.php|phpmyadmin|pma|admin\.php|config\.php|server-status|cgi-bin|vendor\/phpunit|actuator|boaform|HNAP1)/i;

const words = (names: string[]) => new RegExp("(?:^|[^a-z0-9])(?:" + names.map((n) => n.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")).join("|") + ")(?:[^a-z0-9]|$)", "i");
export const AI_RE = words(AI_BOTS);
export const SCAN_RE = words(SCAN_BOTS);
