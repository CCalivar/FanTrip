import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import Image from "next/image";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL, CONTACT_EMAIL } from "@/lib/site";
import { type Lang, type Route, href, other, t } from "@/lib/i18n";
import { LEAGUES } from "@/lib/matches";
import { Consent, CookieButton } from "./client";
import "@/app/globals.css";

const inter = localFont({ src: "../app/fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const fraunces = localFont({ src: "../app/fonts/fraunces.woff2", weight: "100 900", variable: "--font-fraunces", display: "swap" });

export const siteMeta = (l: Lang): Metadata => ({
  metadataBase: new URL(SITE_URL),
  title: { default: l === "en" ? "FanTrip: plan a trip to a football match" : "FanTrip: organiza tu viaje para ver un partido", template: "%s | FanTrip" },
  description: t(l).hero.sub,
  openGraph: { siteName: "FanTrip", type: "website", locale: l === "en" ? "en_GB" : "es_ES" },
  twitter: { card: "summary_large_image" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: { "impact-site-verification": "edf0ddc2-0fa3-4dec-b987-dad0c24d283e" } },
});
/** Canonical + hreflang for a page that exists in both languages. */
export function alternates(l: Lang, r: Route, slug?: string, otherSlug = slug): Metadata["alternates"] {
  const u: Record<Lang, string> = { [l]: href(l, r, slug), [other(l)]: href(other(l), r, otherSlug) } as Record<Lang, string>;
  return { canonical: u[l], languages: { en: u.en, es: u.es, "x-default": u.en } };
}
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}
export function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <JsonLd data={{ "@graph": [
          { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "FanTrip", url: SITE_URL, logo: `${SITE_URL}/fantrip-logo.png`, email: CONTACT_EMAIL, description: t("en").hero.sub },
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: "FanTrip", url: SITE_URL, inLanguage: ["en", "es"], publisher: { "@id": `${SITE_URL}/#org` } },
        ] }} />
        {children}
        <Consent lang={lang} />
        <Analytics />
      </body>
    </html>
  );
}
/** Header, page and footer. `alt` is the same page in the other language. */
export function Page({ lang, alt, children }: { lang: Lang; alt: string; children: React.ReactNode }) {
  const d = t(lang), o = other(lang);
  return (
    <>
      <header className="top"><div className="wrap">
        <Link href={href(lang, "home")} className="brand"><Image src="/fantrip-logo.png" alt="FanTrip" width={34} height={34} priority /><span>Fan<b>Trip</b></span></Link>
        <nav aria-label={d.nav.menu}>
          <Link href={`${href(lang, "home")}#matches`}>{d.nav.matches}</Link>
          <Link href={href(lang, "guides")}>{d.nav.guides}</Link>
          <Link href={href(lang, "blog")}>{d.nav.blog}</Link>
        </nav>
        <a className="lang" href={alt} hrefLang={o} lang={o}>{o === "es" ? "Español" : "English"}</a>
      </div></header>
      <main>{children}</main>
      <footer className="foot"><div className="wrap">
        <div className="g">
          <div><p className="brand"><span style={{ display: "inline" }}>Fan<b>Trip</b></span></p><p>{d.foot.tag}</p><p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p></div>
          <div><h2>{d.foot.leagues}</h2><ul>{LEAGUES.map((x) => <li key={x.slug}><Link href={href(lang, "league", x.slug)}>{x.name}</Link></li>)}</ul></div>
          <div><h2>{d.foot.site}</h2><ul>
            <li><Link href={href(lang, "about")}>{d.foot.about}</Link></li>
            <li><Link href={href(lang, "disclosure")}>{d.foot.disclosure}</Link></li>
            <li><Link href={href(lang, "privacy")}>{d.foot.privacy}</Link></li>
            <li><CookieButton label={d.foot.cookies} /></li>
          </ul></div>
        </div>
        <p className="end">{d.foot.data}</p>
      </div></footer>
    </>
  );
}
export function Crumbs({ lang, items }: { lang: Lang; items: { name: string; url?: string }[] }) {
  const all = [{ name: t(lang).crumbs, url: href(lang, "home") }, ...items];
  return (
    <>
      <p className="crumbs">{all.map((x, i) => <span key={i}>{i > 0 && " / "}{x.url && i < all.length - 1 ? <Link href={x.url}>{x.name}</Link> : x.name}</span>)}</p>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: all.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, ...(x.url ? { item: SITE_URL + x.url } : {}) })) }} />
    </>
  );
}
export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="faq"><h2>{title}</h2><div style={{ marginTop: 12 }}>{items.map((x) => <details key={x.q} open={items.length < 3}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }} />
    </section>
  );
}
