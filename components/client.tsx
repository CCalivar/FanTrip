"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { type Lang, href, t } from "@/lib/i18n";

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} window.dispatchEvent(new Event("ft")); };
const subscribe = (f: () => void) => { window.addEventListener("ft", f); return () => window.removeEventListener("ft", f); };
const useStored = (k: string, server: string | null) => useSyncExternalStore(subscribe, () => read(k), () => server);

/* ---------- match finder ---------- */
export type Item = { id: number; slug: string; home: string; away: string; league: string; leagueName: string; date: string; time: string | null; city: string; key: string; official: boolean };
const norm = (s: string) => s.replace(/ø/gi, "o").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function Rows({ items, lang, hideLeague }: { items: Item[]; lang: Lang; hideLeague?: boolean }) {
  const d = t(lang);
  return <div className="rows">{items.map((m) => (
    <Link key={m.id} href={href(lang, "match", m.slug)} prefetch={false}>
      <span className="d">{m.date}{m.time && `, ${m.time}`}</span>
      <span className="n">{m.home} – {m.away}{m.official && <span className="tag ok">{d.match.off.tag}</span>}<br /><span className="m">{[hideLeague ? "" : m.leagueName, m.city, m.time ? "" : d.tbc].filter(Boolean).join(" · ")}</span></span>
      <span className="go" aria-hidden="true">{d.see}</span>
    </Link>))}</div>;
}
export function Finder({ items, leagues, lang, ok }: { items: Item[]; leagues: { slug: string; name: string }[]; lang: Lang; ok: boolean }) {
  const d = t(lang);
  const [q, setQ] = useState(""); const [lg, setLg] = useState(""); const [n, setN] = useState(8);
  const found = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return items.filter((m) => (!lg || m.league === lg) && words.every((w) => m.key.includes(w)));
  }, [items, q, lg]);
  return (
    <div className="finder" id="matches">
      <div className="row">
        <div><label htmlFor="q">{d.search.label}</label><input id="q" className="field" type="search" placeholder={d.search.ph} value={q} onChange={(e) => { setQ(e.target.value); setN(8); }} /></div>
        <div><label htmlFor="lg">{d.match.comp}</label><select id="lg" className="field" value={lg} onChange={(e) => { setLg(e.target.value); setN(8); }}><option value="">{d.search.all}</option>{leagues.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select></div>
      </div>
      <p className="count small muted" role="status">{!ok ? d.search.down : found.length ? `${found.length} ${d.search.results}` : d.search.none}</p>
      <Rows items={found.slice(0, n)} lang={lang} />
      {found.length > n && <button className="btn ghost more" onClick={() => setN(n + 24)}>{d.search.more}</button>}
    </div>
  );
}

/* ---------- flights ---------- */
type Fare = { price: number; airline: string; stops: number; url: string };
export function Flights({ lang, id, dest, origins, alreadyIn }: { lang: Lang; id: number; dest: string | null; origins: { iata: string; name: string }[]; alreadyIn: string | null }) {
  const d = t(lang).match;
  const stored = useStored("ft-origin", null);
  const origin = stored && origins.some((o) => o.iata === stored) ? stored : lang === "es" ? "MAD" : "LON";
  const [res, setRes] = useState<{ k: string; fares: Fare[]; url: string } | null>(null);
  const k = `${id}-${origin}`;
  const same = alreadyIn === origin;
  useEffect(() => {
    if (!dest || same) return;
    const c = new AbortController();
    fetch(`/api/flights?match=${id}&origin=${origin}`, { signal: c.signal }).then((r) => r.json()).then((x) => setRes({ k, fares: x.fares || [], url: x.url })).catch(() => { if (!c.signal.aborted) setRes({ k, fares: [], url: "" }); });
    return () => c.abort();
  }, [id, origin, dest, same, k]);
  const cur = res?.k === k ? res : null;
  return (
    <>
      <div className="origin"><label htmlFor="from">{d.from}</label><select id="from" value={origin} onChange={(e) => write("ft-origin", e.target.value)}>{origins.map((o) => <option key={o.iata} value={o.iata}>{o.name}</option>)}</select></div>
      <div aria-live="polite" style={{ marginTop: 12 }}>
        {same ? <p>{d.flightSame}</p> : !cur && dest ? <p className="muted">{d.loading}</p> : cur?.fares.length ? <>
          {cur.fares.map((f, i) => <div className="offer" key={i}><div><strong>{f.airline}<span className="tag">{d.partner}</span></strong><span className="small muted">{f.stops ? `${f.stops} ${f.stops === 1 ? d.stop : d.stops}` : d.direct}</span></div><div className="side"><span><span className="small muted">{d.flightFrom}</span> <span className="p">{f.price} €</span></span><a className="btn" href={f.url} target="_blank" rel="sponsored noopener">Aviasales</a></div></div>)}
          <p className="small muted">{d.flightSeen}</p></>
          : <div className="offer"><div><strong>Aviasales<span className="tag">{d.partner}</span></strong><span className="small muted">{dest ? d.flightNone : d.flightTbd}</span></div><a className="btn" href={cur?.url || `/api/flights?match=${id}&origin=${origin}&go=1`} target="_blank" rel="sponsored noopener">{d.flightSearch}</a></div>}
      </div>
    </>
  );
}
export function HotelMap({ src, label }: { src: string; label: string }) {
  const [on, setOn] = useState(false);
  return on ? <iframe className="map" src={src} title={label} loading="lazy" /> : <button className="btn ghost" onClick={() => setOn(true)} style={{ marginTop: 12 }}>{label}</button>;
}
export function CopyLink({ lang }: { lang: Lang }) {
  const d = t(lang).match; const [ok, setOk] = useState(false);
  return <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(location.href).then(() => setOk(true), () => {})}>{ok ? d.copied : d.share}</button>;
}

/* ---------- newsletter ---------- */
export function SignUp({ lang, topic = "", name, wide }: { lang: Lang; topic?: string; name?: string; wide?: boolean }) {
  const d = t(lang).sub; const [s, setS] = useState<"" | "sending" | "ok" | "err" | "bad" | "off">("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!f.get("consent")) return setS("bad");
    setS("sending");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.get("email"), website: f.get("website"), consent: true, lang, topic }) });
      setS(r.ok ? "ok" : r.status === 400 ? "bad" : r.status === 503 ? "off" : "err");
    } catch { setS("err"); }
  }
  const id = `s-${topic || "all"}`;
  return (
    <section className={`sub${wide ? " wide" : ""}`}>
      <h2>{name ? `${d.titleFor} ${name}` : d.title}</h2><p className="small" style={{ marginTop: 6 }}>{d.body}</p>
      {s === "ok" ? <p role="status" style={{ marginTop: 14, fontWeight: 600 }}>{d.ok}</p> :
        <form onSubmit={send}>
          <div><label className="sr" htmlFor={id}>{d.email}</label><input id={id} className="field" type="email" name="email" required autoComplete="email" placeholder={d.email} /></div>
          <button className="btn" disabled={s === "sending"}>{s === "sending" ? d.sending : d.cta}</button>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label className="chk"><input type="checkbox" name="consent" /><span>{d.consent} <a href={href(lang, "privacy")}>{d.privacy}</a>.</span></label>
          {s && s !== "sending" && <p className="msg small" role="alert">{d[s]}</p>}
        </form>}
    </section>
  );
}

/* ---------- cookies: the Impact tag only loads after "Accept" ---------- */
export function Consent({ lang }: { lang: Lang }) {
  const c = useStored("ft-consent", "pending"); const d = t(lang).consent;
  useEffect(() => {
    if (c !== "yes" || document.getElementById("impact-tag")) return;
    const s = document.createElement("script"); s.id = "impact-tag";
    s.text = `(function(i,m,p,a,c,t){c.ire_o=p;c[p]=c[p]||function(){(c[p].a=c[p].a||[]).push(arguments)};t=a.createElement(m);var z=a.getElementsByTagName(m)[0];t.async=1;t.src=i;z.parentNode.insertBefore(t,z)})('https://utt.impactcdn.com/P-A7243249-d625-4eab-8b38-e5775e4381ef1.js','script','impactStat',document,window);impactStat('transformLinks');impactStat('trackImpression');`;
    document.head.appendChild(s);
  }, [c]);
  if (c) return null;
  return <div className="consent" role="region" aria-label="Cookies"><p>{d.text}</p><div><button className="btn ghost" onClick={() => write("ft-consent", "no")}>{d.no}</button><button className="btn ghost" onClick={() => write("ft-consent", "yes")}>{d.yes}</button></div></div>;
}
export function CookieButton({ label }: { label: string }) {
  return <button onClick={() => { try { localStorage.removeItem("ft-consent"); } catch {} window.dispatchEvent(new Event("ft")); }}>{label}</button>;
}
