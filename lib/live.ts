import { CONTACT_EMAIL } from "./site";
import type { City } from "./cities";
import type { Lang } from "./i18n";
/* eslint-disable @typescript-eslint/no-explicit-any */
// Informational sources (free, commercial use allowed). Each one returns null on
// failure and the page simply omits the block.

/** MET Norway, CC BY 4.0. Requires an identifying User-Agent and attribution. */
export async function forecast(city: City, utc: string) {
  const days = (new Date(utc).getTime() - Date.now()) / 864e5;
  if (days > 9 || days < 0) return null;
  try {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${city.lat}&lon=${city.lon}`, { headers: { "User-Agent": `FanTrip/1.0 ${CONTACT_EMAIL}` }, next: { revalidate: 10800 } });
    if (!r.ok) return null;
    const ts: any[] = (await r.json()).properties.timeseries;
    const k = new Date(utc).getTime();
    const e = ts.reduce((a, b) => (Math.abs(new Date(b.time).getTime() - k) < Math.abs(new Date(a.time).getTime() - k) ? b : a));
    const rain = (e.data.next_1_hours || e.data.next_6_hours)?.details?.precipitation_amount;
    return { temp: Math.round(e.data.instant.details.air_temperature), rain: typeof rain === "number" ? rain : null };
  } catch { return null; }
}
/** Frankfurter, central bank reference rates, no key. */
export async function rate(cur: string) {
  if (cur === "EUR") return null;
  try {
    const r = await fetch(`https://api.frankfurter.dev/v2/rate/eur/${cur.toLowerCase()}`, { next: { revalidate: 43200 } });
    const v = r.ok ? (await r.json()).rate : null;
    return typeof v === "number" ? v : null;
  } catch { return null; }
}
export type Fare = { price: number; airline: string; out: string; stops: number; link: string };
/** Aviasales Data API: fares found by users in recent days. Same account as our links. */
export async function fares(origin: string, dest: string, out: string, back: string): Promise<Fare[]> {
  const token = process.env.TRAVELPAYOUTS_TOKEN;
  if (!token) return [];
  const q = new URLSearchParams({ origin, destination: dest, departure_at: out, return_at: back, one_way: "false", currency: "eur", sorting: "price", limit: "3", market: "es" });
  try {
    const r = await fetch(`${process.env.TRAVELPAYOUTS_BASE || "https://api.travelpayouts.com"}/aviasales/v3/prices_for_dates?${q}`, { headers: { "X-Access-Token": token }, next: { revalidate: 10800 } });
    if (!r.ok) return [];
    const d = await r.json();
    return (d.data || []).filter((x: any) => x.price > 0 && x.link).map((x: any) => ({ price: Math.round(x.price), airline: x.airline, out: x.departure_at, stops: (x.transfers || 0) + (x.return_transfers || 0), link: x.link }));
  } catch { return []; }
}
export type Tour = { title: string; url: string; price: number | null; img: string | null };
/** Viator affiliate API. productUrl already carries our affiliate ID. */
export async function tours(city: string, l: Lang): Promise<Tour[]> {
  const key = process.env.VIATOR_API_KEY;
  if (!key) return [];
  try {
    const r = await fetch("https://api.viator.com/partner/search/freetext", {
      method: "POST", next: { revalidate: 86400 },
      headers: { "exp-api-key": key, Accept: "application/json;version=2.0", "Accept-Language": l === "es" ? "es" : "en", "Content-Type": "application/json" },
      body: JSON.stringify({ searchTerm: `${city} football stadium tour`, searchTypes: [{ searchType: "PRODUCTS", pagination: { start: 1, count: 3 } }], currency: "EUR" }),
    });
    if (!r.ok) return [];
    const d = await r.json();
    return (d.products?.results || []).filter((p: any) => p.productUrl).map((p: any) => ({ title: p.title, url: p.productUrl, price: p.pricing?.summary?.fromPrice ?? null, img: p.images?.[0]?.variants?.find((v: any) => v.width >= 360)?.url ?? null }));
  } catch { return []; }
}
