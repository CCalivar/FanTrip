import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { type Lang, href, other, t } from "@/lib/i18n";
import { CITIES, ORIGINS, plain } from "@/lib/cities";
import { LEAGUES, type Match, fmtDate, fmtTime, getMatch, getMatches, getTable, isOver, leagueBySlug, matchSlug, picks, tripDates, week, withinDays } from "@/lib/matches";
import { extras, hotelPartner, ticketPartners } from "@/lib/affiliates";
import { type Official, official } from "@/lib/official";
import { forecast, rate, tours } from "@/lib/live";
import { type Doc, type Kind, docByKey, docBySlug, docs, toHtml } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { Crumbs, Faq, JsonLd, Page, alternates } from "./shell";
import { CopyLink, Finder, Flights, HotelMap, type Item, Rows, SignUp } from "./client";

const tzOf = (m: Match) => (m.city && CITIES[m.city].tz) || (m.league === "brasileirao" ? "America/Sao_Paulo" : "Europe/Madrid");
const cityName = (m: Match, l: Lang) => (m.city ? CITIES[m.city][l] : "");
const item = (m: Match, l: Lang): Item => ({ id: m.id, slug: matchSlug(m), home: m.home, away: m.away, league: m.league, leagueName: m.leagueName, date: fmtDate(m.utc, l, tzOf(m)), time: m.timed ? fmtTime(m.utc, l, tzOf(m)) : null, city: cityName(m, l), official: official(m).status === "available", key: plain(`${m.home} ${m.away} ${m.leagueName} ${m.city ? `${CITIES[m.city].en} ${CITIES[m.city].es}` : ""}`) });
const og = (title: string, description: string) => ({ title, description, siteName: "FanTrip" });

function Cards({ list, kind, lang }: { list: Doc[]; kind: Kind; lang: Lang }) {
  return <div className="grid">{list.map((x) => <Link className="card" key={x.key} href={href(lang, kind, x.slug)}><h3>{x.title}</h3><p className="small muted">{x.description}</p><span className="go">{fmtDate(x.updated, lang)} · {x.minutes} {t(lang).article.min}</span></Link>)}</div>;
}

const money = (o: Official, l: Lang) => new Intl.NumberFormat(l === "en" ? "en-GB" : "es-ES", { style: "currency", currency: o.currency, maximumFractionDigits: 0 }).format(o.from ?? 0);
/** Step 1: the club's own sale always comes first; resale is the fallback. */
function Tickets({ m, lang, tz }: { m: Match; lang: Lang; tz: string }) {
  const x = t(lang).match, f = x.off, o = official(m), partners = ticketPartners(m.home, m.away, tz), hot = o.status === "available";
  const title = o.status === "soon" ? `${f.soon} ${o.opens ? fmtDate(o.opens, lang, "UTC", true) : "…"}` : o.status === "unknown" && !o.url ? f.none : f[o.status];
  return (
    <>
      <div className={`official ${o.status}`}>
        <div><span className="small">{f.name}: {m.home}</span><strong>{title}</strong>
          <span className="small muted">{f[`${o.status}Sub`]}{o.from !== null && <>, {f.from} <b>{money(o, lang)}</b></>}{!f[`${o.status}Sub`].endsWith(".") && "."}{o.checked && ` ${f.checked} ${fmtDate(o.checked, lang, "UTC")}.`}</span></div>
        {o.url && <a className={`btn${o.status === "soldout" ? " ghost" : ""}`} href={o.url} target="_blank" rel="noopener">{f.cta}</a>}
      </div>
      {partners.length > 0 && <div className="resale"><h4>{f.resale}</h4>
        {m.league === "premier-league" && <p className="small">{x.resaleUk}</p>}
        {partners.map((p) => <div className="offer" key={p.name}><div><strong>{p.name}<span className="tag">{x.partner}</span></strong><span className="small muted">{x.resale} {x.ticketNo}</span></div><a className={`btn${hot || o.status !== "soldout" ? " ghost" : ""}`} href={p.url} target="_blank" rel="sponsored noopener">{lang === "en" ? "See resale" : "Ver reventa"}</a></div>)}
      </div>}
    </>
  );
}

/* ---------- home ---------- */
export async function Home({ lang }: { lang: Lang }) {
  const d = t(lang); const { matches, ok } = await getMatches();
  const soon = matches.filter((m) => withinDays(m, 60));
  const top = picks(matches), onSale = week(matches, 30).filter((m) => official(m).status === "available").slice(0, 6); const final = docByKey("guides", lang, d.final.key);
  return (
    <Page lang={lang} alt={href(other(lang), "home")}>
      <div className="hero"><div className="wrap"><h1>{d.hero.a}<em>{d.hero.b}</em></h1><p>{d.hero.sub}</p></div></div>
      <div className="wrap">
        <Finder items={soon.map((m) => item(m, lang))} leagues={LEAGUES.map(({ slug, name }) => ({ slug, name }))} lang={lang} ok={ok} />
        {onSale.length > 0 && <section className="sec"><div className="head"><div><h2>{d.match.off.home}</h2><p>{d.match.off.homeSub}</p></div></div>
          <div className="grid">{onSale.map((m) => { const i = item(m, lang), o = official(m); return <Link className="card ok" key={m.id} href={href(lang, "match", i.slug)}><span className="small muted">{i.date}{i.time && `, ${i.time}`} · {i.leagueName}</span><h3>{m.home} – {m.away}</h3><span className="small">{d.match.off.name}{o.from !== null && <>: {d.match.off.from} <strong>{money(o, lang)}</strong></>}</span><span className="small muted">{d.match.off.checked} {fmtDate(o.checked!, lang, "UTC")}</span><span className="go">{d.see}</span></Link>; })}</div></section>}
        {top.length > 0 && <section className="sec"><div className="head"><div><h2>{d.picks.title}</h2><p>{d.picks.sub}</p></div></div>
          <div className="grid">{top.map((m) => { const i = item(m, lang); return <Link className="card" key={m.id} href={href(lang, "match", i.slug)}><span className="small muted">{i.date}{i.time && `, ${i.time}`} · {i.leagueName}</span><h3>{m.home} – {m.away}</h3><span className="small muted">{i.city}</span><span className="go">{d.see}</span></Link>; })}</div></section>}
        {final && <section className="sec"><div className="final"><div><p className="k">{d.final.kicker}</p><h2>{d.final.title}</h2><p>{d.final.body}</p></div><Link className="btn" href={href(lang, "guides", final.slug)}>{d.final.cta}</Link></div></section>}
        <section className="sec"><div className="head"><h2>{d.latest}</h2><Link href={href(lang, "blog")}>{d.allPosts}</Link></div><Cards list={docs("blog", lang).slice(0, 3)} kind="blog" lang={lang} /></section>
        <section className="sec"><div className="head"><div><h2>{d.guidesTitle}</h2><p>{d.guidesSub}</p></div><Link href={href(lang, "guides")}>{d.allGuides}</Link></div><Cards list={docs("guides", lang).slice(0, 6)} kind="guides" lang={lang} /></section>
        <div className="sec"><SignUp lang={lang} wide /></div>
      </div>
    </Page>
  );
}

/* ---------- league ---------- */
export async function leagueMeta(lang: Lang, slug: string): Promise<Metadata> {
  const l = leagueBySlug(slug); if (!l) return {};
  const title = lang === "en" ? `${l.name} trips: fixtures, tickets, flights and hotels` : `Viajar a la ${l.name}: calendario, entradas, vuelos y hoteles`;
  const description = lang === "en" ? `Upcoming ${l.name} fixtures with kick-off in local time, the table and a trip page for every match.` : `Próximos partidos de ${l.name} con hora local, clasificación y una página para organizar cada viaje.`;
  return { title, description, alternates: alternates(lang, "league", slug), openGraph: og(title, description) };
}
export async function League({ lang, slug }: { lang: Lang; slug: string }) {
  const l = leagueBySlug(slug); if (!l) notFound();
  const d = t(lang); const [{ matches, ok }, table] = await Promise.all([getMatches(), getTable(l.code)]);
  const ms = matches.filter((m) => m.league === slug).slice(0, 60);
  return (
    <Page lang={lang} alt={href(other(lang), "league", slug)}>
      <div className="phead"><div className="wrap"><Crumbs lang={lang} items={[{ name: l.name, url: href(lang, "league", slug) }]} /><h1>{l.name}</h1><p className="lead">{(await leagueMeta(lang, slug)).description}</p></div></div>
      <div className="wrap">
        <nav className="pills" aria-label={d.foot.leagues}>{LEAGUES.map((x) => <Link key={x.slug} href={href(lang, "league", x.slug)} aria-current={x.slug === slug ? "page" : undefined}>{x.name}</Link>)}</nav>
        <div className="cols"><section><h2>{d.allMatches}</h2>{ms.length ? <Rows items={ms.map((m) => item(m, lang))} lang={lang} hideLeague /> : <p className="muted" style={{ marginTop: 12 }}>{ok ? d.search.none : d.search.down}</p>}</section>
          <aside>
            {table.length > 0 && <div className="box"><h2>{d.table.title}</h2><table><thead><tr><th>{d.table.pos}</th><th>{d.table.team}</th><th className="num-c">{d.table.p}</th><th className="num-c">{d.table.gd}</th><th className="num-c">{d.table.pts}</th></tr></thead><tbody>{table.map((r) => <tr key={r.id}><td>{r.pos}</td><td>{r.team}</td><td className="num-c">{r.p}</td><td className="num-c">{r.gd}</td><td className="num-c">{r.pts}</td></tr>)}</tbody></table></div>}
            <SignUp lang={lang} topic={slug} name={l.name} />
          </aside></div>
      </div>
    </Page>
  );
}

/* ---------- match ---------- */
const idOf = (slug: string) => { const n = /^(\d{1,9})(-|$)/.exec(slug); return n ? Number(n[1]) : null; };
export async function matchMeta(lang: Lang, slug: string): Promise<Metadata> {
  const id = idOf(slug), m = id ? await getMatch(id) : null; if (!m) return {};
  const date = fmtDate(m.utc, lang, tzOf(m), true), c = cityName(m, lang);
  const title = lang === "en" ? `${m.home} vs ${m.away}: tickets, flights and hotels` : `${m.home} – ${m.away}: entradas, vuelos y hoteles`;
  const description = lang === "en" ? `${m.leagueName}, ${date}${c && ` in ${c}`}. Where to get tickets, which airport to fly to and where to stay.` : `${m.leagueName}, ${date}${c && ` en ${c}`}. Dónde comprar entradas, a qué aeropuerto volar y dónde dormir.`;
  return { title, description, alternates: alternates(lang, "match", matchSlug(m)), openGraph: og(title, description), robots: m.finished ? { index: false } : undefined };
}
export async function MatchPage({ lang, slug }: { lang: Lang; slug: string }) {
  const id = idOf(slug), m = id ? await getMatch(id) : null; if (!m) notFound();
  if (slug !== matchSlug(m)) permanentRedirect(href(lang, "match", matchSlug(m)));
  const d = t(lang), x = d.match, tz = tzOf(m), c = m.city ? CITIES[m.city] : null, cn = cityName(m, lang), lg = leagueBySlug(m.league)!;
  const date = fmtDate(m.utc, lang, tz, true), time = m.timed ? fmtTime(m.utc, lang, tz) : null, name = `${m.home} – ${m.away}`;
  const url = href(lang, "match", matchSlug(m));
  const head = <div className="phead"><div className="wrap"><Crumbs lang={lang} items={[{ name: m.leagueName, url: href(lang, "league", m.league) }, { name, url }]} /><h1>{name}</h1>
    <dl className="facts"><div><dt>{x.when}</dt><dd>{date}<br />{time ? `${time} (${d.local})` : d.tbc}</dd></div>{cn && <div><dt>{x.where}</dt><dd>{cn}</dd></div>}<div><dt>{x.comp}</dt><dd>{m.leagueName}</dd></div></dl></div></div>;
  const alt = href(other(lang), "match", matchSlug(m));
  if (isOver(m)) return <Page lang={lang} alt={alt}>{head}<div className="wrap sec"><p>{x.played}</p><p style={{ marginTop: 14 }}><Link className="btn" href={href(lang, "league", m.league)}>{x.playedCta}</Link></p></div></Page>;

  const { out: checkin, back: checkout } = tripDates(m.utc, tz);
  const [wx, fx, tt, table, all] = await Promise.all([c && m.timed ? forecast(c, m.utc) : null, c ? rate(c.cur) : null, c ? tours(c.en, lang) : [], getTable(lg.code), getMatches()]);
  const hotel = c ? hotelPartner(c.en, checkin, checkout, c.lat, c.lon) : null;
  const pos = [m.homeId, m.awayId].map((i) => table.find((r) => r.id === i));
  const more = all.matches.filter((o) => o.id !== m.id && (o.home === m.home || o.away === m.home)).slice(0, 4);
  const ord = (n: number) => (lang === "es" ? `${n}.º` : `No. ${n}`);
  const partners = ticketPartners(m.home, m.away, tz);
  const faq = lang === "en" ? [
    { q: `When is ${m.home} vs ${m.away}?`, a: `${date}${time ? `, at ${time} local time` : ". The kick-off time is not confirmed yet"}. Leagues move fixtures for TV, so check again before you book anything non-refundable.` },
    ...(c ? [{ q: `Which airport should I fly to?`, a: `${c.iata ? `For ${c.en} we search flights to ${c.iata}` : `There is no airport on file for ${c.en}`}. Arrive the day before the match; if you travel on the day, leave at least five hours between landing and kick-off.` }] : []),
    { q: `Where can I buy tickets for ${m.home} vs ${m.away}?`, a: `Start with the official ${m.home} website.${partners.length ? ` If it is sold out, resale platforms such as ${partners.map((p) => p.name).join(", ")} list tickets, which can cost more than face value.` : ""} Check whether the ticket has a name on it and whether it can be transferred.` },
  ] : [
    { q: `¿Cuándo es el ${m.home} – ${m.away}?`, a: `${date}${time ? `, a las ${time} hora local` : ". La hora todavía no está confirmada"}. Las ligas mueven partidos por televisión, así que vuelve a mirarlo antes de reservar algo sin devolución.` },
    ...(c ? [{ q: `¿A qué aeropuerto conviene volar?`, a: `${c.iata ? `Para ${c.es} buscamos vuelos a ${c.iata}` : `No tenemos aeropuerto cargado para ${c.es}`}. Llega el día anterior; si viajas el mismo día, deja al menos cinco horas entre el aterrizaje y el inicio.` }] : []),
    { q: `¿Dónde se compran las entradas del ${m.home} – ${m.away}?`, a: `Empieza por la web oficial del ${m.home}.${partners.length ? ` Si está agotado, plataformas de reventa como ${partners.map((p) => p.name).join(", ")} publican entradas, que pueden costar más que el precio original.` : ""} Comprueba si la entrada es nominativa y si se puede transferir.` },
  ];
  return (
    <Page lang={lang} alt={alt}>
      {head}
      <JsonLd data={{ "@type": "SportsEvent", name: `${m.home} vs ${m.away}`, startDate: m.timed ? m.utc : m.utc.slice(0, 10), sport: "Soccer", eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", url: SITE_URL + url, homeTeam: { "@type": "SportsTeam", name: m.home }, awayTeam: { "@type": "SportsTeam", name: m.away }, superEvent: { "@type": "SportsEvent", name: m.leagueName }, ...(c ? { location: { "@type": "Place", name: c.en, address: { "@type": "PostalAddress", addressLocality: c.en } } } : {}) }} />
      <div className="wrap"><div className="cols">
        <div>
          <h2>{x.trip}</h2><p className="muted">{x.tripSub}</p><p className="note">{x.disclosure}</p>
          <div className="steps">
            <section className="step"><header><span className="num">1</span><h3>{x.ticket}</h3></header>
              <Tickets m={m} lang={lang} tz={tz} />
            </section>
            <section className="step"><header><span className="num">2</span><h3>{x.flight}</h3><p className="small muted">{x.flightOut} {fmtDate(checkin, lang)}, {x.flightBack} {fmtDate(checkout, lang)}.{c?.iata && ` ${x.airport}: ${c.iata}.`}</p></header>
              <Flights lang={lang} id={m.id} dest={c?.iata ?? null} alreadyIn={c?.iata ?? null} origins={ORIGINS.map((o) => ({ iata: o.iata, name: o[lang] })).sort((a, b) => a.name.localeCompare(b.name, lang))} />
            </section>
            {hotel && c && <section className="step"><header><span className="num">3</span><h3>{x.hotel}</h3><p className="small muted">{x.hotelSub}</p></header>
              <div className="offer"><div><strong>Booking.com{hotel.tracked && <span className="tag">{x.partner}</span>}</strong><span className="small muted">{fmtDate(checkin, lang)} → {fmtDate(checkout, lang)}</span></div><a className="btn" href={hotel.url} target="_blank" rel={hotel.tracked ? "sponsored noopener" : "noopener"}>{x.hotelCta} {cn}</a></div>
              {hotel.map && <HotelMap src={hotel.map} label={x.hotelMap} />}
            </section>}
            {tt.length > 0 && <section className="step"><header><span className="num">4</span><h3>{x.exp}</h3><p className="small muted">{x.expSub} {cn}</p></header>
              {tt.map((o) => <div className="offer" key={o.url}><div><strong>{o.title}</strong><span className="small muted">Viator<span className="tag">{x.partner}</span></span></div><div className="side">{o.price !== null && <span><span className="small muted">{x.expFrom}</span> <span className="p">{Math.round(o.price)} €</span></span>}<a className="btn" href={o.url} target="_blank" rel="sponsored noopener">{d.extras.cta}</a></div></div>)}
            </section>}
          </div>
          <div style={{ marginTop: 40 }}><Faq title={x.faq} items={faq} /></div>
        </div>
        <aside>
          <SignUp lang={lang} topic={m.home} name={m.home} />
          <div className="box"><h2>{x.know}</h2><dl className="kv">
            {pos[0] && pos[1] && <div><dt>{x.tablePos}</dt><dd>{m.home}: {ord(pos[0].pos)} ({pos[0].pts} pts)<br />{m.away}: {ord(pos[1].pos)} ({pos[1].pts} pts)</dd></div>}
            {c && <div><dt>{x.weather}</dt><dd>{wx ? `${wx.temp} °C${wx.rain !== null ? ` · ${x.rain} ${wx.rain} mm` : ""}` : <span className="muted small">{x.weatherLater}</span>}{wx && <><br /><a className="small muted" href="https://www.met.no/en">MET Norway</a></>}</dd></div>}
            {fx && c && <div><dt>{x.fx}</dt><dd>1 € = {new Intl.NumberFormat(lang === "es" ? "es-ES" : "en-GB", { maximumFractionDigits: 2 }).format(fx)} {c.cur}</dd></div>}
          </dl></div>
          <div className="box"><h2>{x.extras}</h2><p className="small muted">{x.extrasSub}</p><ul className="xt" style={{ marginTop: 8 }}>{extras().map((e) => <li key={e.key}><span><strong>{d.extras[e.key][0]}</strong><span className="tag">{x.partner}</span><br /><span className="small muted">{d.extras[e.key][1]}</span></span><a href={e.url} target="_blank" rel="sponsored noopener">{d.extras.cta}<span className="sr"> {d.extras[e.key][0]}</span></a></li>)}</ul></div>
          <CopyLink lang={lang} />
        </aside>
      </div>
      {more.length > 0 && <section className="sec"><h2>{x.more} {m.home}</h2><Rows items={more.map((o) => item(o, lang))} lang={lang} /></section>}
      </div>
    </Page>
  );
}

/* ---------- guides and blog ---------- */
const kindText = (k: Kind, l: Lang) => (k === "guides" ? [t(l).guidesTitle, t(l).guidesSub] : [t(l).blogTitle, t(l).blogSub]);
export function listMeta(lang: Lang, kind: Kind): Metadata {
  const [title, description] = kindText(kind, lang);
  const a = alternates(lang, kind);
  return { title, description, alternates: kind === "blog" ? { ...a, types: { "application/rss+xml": lang === "en" ? "/feed.xml" : "/es-feed.xml" } } : a, openGraph: og(title, description) };
}
export function DocList({ lang, kind }: { lang: Lang; kind: Kind }) {
  const [title, sub] = kindText(kind, lang);
  return <Page lang={lang} alt={href(other(lang), kind)}><div className="phead"><div className="wrap"><Crumbs lang={lang} items={[{ name: title, url: href(lang, kind) }]} /><h1>{title}</h1><p className="lead">{sub}</p></div></div><div className="wrap sec"><Cards list={docs(kind, lang)} kind={kind} lang={lang} /><div className="sec"><SignUp lang={lang} wide /></div></div></Page>;
}
export function docMeta(lang: Lang, kind: Kind, slug: string): Metadata {
  const a = docBySlug(kind, lang, slug); if (!a) return {};
  const o = docByKey(kind, other(lang), a.key);
  return { title: a.title, description: a.description, alternates: o ? alternates(lang, kind, a.slug, o.slug) : { canonical: href(lang, kind, a.slug) }, openGraph: { ...og(a.title, a.description), type: "article", publishedTime: a.date, modifiedTime: a.updated } };
}
export async function DocPage({ lang, kind, slug }: { lang: Lang; kind: Kind; slug: string }) {
  const a = docBySlug(kind, lang, slug); if (!a) notFound();
  const d = t(lang), o = docByKey(kind, other(lang), a.key), url = href(lang, kind, a.slug);
  const rel = docs(kind, lang).filter((x) => x.key !== a.key).sort((p, q) => Number(q.category === a.category) - Number(p.category === a.category)).slice(0, 4);
  const ex = extras().filter((e) => (a.category === "esim" ? e.key.startsWith("esim") : a.category === "insurance" ? e.key === "insurance" : a.category === "money" ? e.key === "card" : e.key === "esim" || e.key === "transfer"));
  return (
    <Page lang={lang} alt={o ? href(other(lang), kind, o.slug) : href(other(lang), kind)}>
      <JsonLd data={{ "@type": kind === "blog" ? "BlogPosting" : "Article", headline: a.title, description: a.description, datePublished: a.date, dateModified: a.updated, inLanguage: lang, mainEntityOfPage: SITE_URL + url, author: { "@id": `${SITE_URL}/#org` }, publisher: { "@id": `${SITE_URL}/#org` }, ...(a.sources.length ? { citation: a.sources.map((s) => s.url) } : {}) }} />
      <div className="phead"><div className="wrap"><Crumbs lang={lang} items={[{ name: kindText(kind, lang)[0], url: href(lang, kind) }, { name: a.title, url }]} /><h1 style={{ maxWidth: "24ch" }}>{a.title}</h1><p className="lead">{a.description}</p><p className="small" style={{ marginTop: 14, color: "#bdb4a3" }}>{d.article.updated}: {fmtDate(a.updated, lang, "UTC", true)} · {a.minutes} {d.article.min}</p></div></div>
      <div className="wrap"><div className="cols">
        <article><div className="prose" dangerouslySetInnerHTML={{ __html: await toHtml(a.body) }} />
          {kind === "guides" && <p className="small muted" style={{ marginTop: 28 }}>{lang === "en" ? "Price ranges in this guide are indicative. Check the current price on each site." : "Los rangos de precio de esta guía son orientativos. Comprueba el precio actual en cada web."}</p>}
          {a.faq.length > 0 && <div style={{ marginTop: 40 }}><Faq title={lang === "en" ? "Quick answers" : "Respuestas rápidas"} items={a.faq} /></div>}
          {a.sources.length > 0 && <div style={{ marginTop: 32 }} className="small"><h2 style={{ fontSize: "1.1rem" }}>{d.article.sources}</h2><ul style={{ marginTop: 8 }}>{a.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.name}</a></li>)}</ul></div>}
        </article>
        <aside>
          <SignUp lang={lang} topic={a.key} />
          {ex.length > 0 && <div className="box"><h2>{d.match.extras}</h2><p className="small muted">{d.match.disclosure}</p><ul className="xt" style={{ marginTop: 8 }}>{ex.map((e) => <li key={e.key}><span><strong>{d.extras[e.key][0]}</strong><span className="tag">{d.match.partner}</span><br /><span className="small muted">{d.extras[e.key][1]}</span></span><a href={e.url} target="_blank" rel="sponsored noopener">{d.extras.cta}</a></li>)}</ul></div>}
          <div className="box"><h2>{d.article.related}</h2><ul className="xt">{rel.map((r) => <li key={r.key}><Link href={href(lang, kind, r.slug)} style={{ padding: 0 }}>{r.title}</Link></li>)}</ul></div>
        </aside>
      </div></div>
    </Page>
  );
}
