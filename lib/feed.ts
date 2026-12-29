import { SITE_URL } from "./site";
import { type Lang, href, t } from "./i18n";
import { docs } from "./content";
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const feed = (l: Lang) => new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>FanTrip ${t(l).blogTitle}</title><link>${SITE_URL}${href(l, "blog")}</link><description>${x(t(l).blogSub)}</description><language>${l}</language>${docs("blog", l).map((d) => `<item><title>${x(d.title)}</title><link>${SITE_URL}${href(l, "blog", d.slug)}</link><guid>${SITE_URL}${href(l, "blog", d.slug)}</guid><pubDate>${new Date(d.date).toUTCString()}</pubDate><description>${x(d.description)}</description></item>`).join("")}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
