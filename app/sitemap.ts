import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { LANGS, type Lang, type Route, href, other } from "@/lib/i18n";
import { LEAGUES, getMatches, matchSlug, withinDays } from "@/lib/matches";
import { docByKey, docs } from "@/lib/content";
export const revalidate = 21600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const both = (r: Route, slug?: string, lastModified?: string): MetadataRoute.Sitemap => LANGS.map((l) => ({ url: SITE_URL + href(l, r, slug), lastModified, alternates: { languages: { en: SITE_URL + href("en", r, slug), es: SITE_URL + href("es", r, slug) } } }));
  const { matches } = await getMatches();
  const near = matches.filter((m) => withinDays(m, 90));
  const doc = (l: Lang, k: "guides" | "blog") => docs(k, l).map((d) => { const o = docByKey(k, other(l), d.key); return { url: SITE_URL + href(l, k, d.slug), lastModified: d.updated, ...(o ? { alternates: { languages: { [l]: SITE_URL + href(l, k, d.slug), [other(l)]: SITE_URL + href(other(l), k, o.slug) } } } : {}) }; });
  return [...both("home"), ...both("guides"), ...both("blog"), ...both("about"), ...both("disclosure"), ...LEAGUES.flatMap((l) => both("league", l.slug)), ...LANGS.flatMap((l) => [...doc(l, "guides"), ...doc(l, "blog")]), ...near.flatMap((m) => both("match", matchSlug(m)))];
}
