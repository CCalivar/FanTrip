// Two kinds of partner, kept apart because the page treats them differently:
//
//  1. RELATED: the offer is about this match (ticket, flight, hotel, tour).
//     The data comes from the partner's API or widget and the link carries our ID.
//  2. STANDALONE: useful on any trip (eSIM, transfer, insurance, card). No API,
//     only our tracked link, never a price we cannot verify.
//
// New partners are switched on from Vercel with an env var holding the tracked
// URL. Placeholders: {q} teams, {city}, {checkin}, {checkout}, {url} target URL.
const TP = (target: string, p: number, campaign: number) => `https://tp.media/r?marker=723474.FT&trs=523774&p=${p}&u=${encodeURIComponent(target)}&campaign_id=${campaign}`;

export function flightLink(origin: string, dest: string, out: string, back: string, path?: string) {
  const dm = (d: string) => d.slice(8, 10) + d.slice(5, 7);
  return TP(`https://www.aviasales.com${path || `/search/${origin}${dm(out)}${dest}${dm(back)}1`}`, 4114, 100);
}
export const flightHome = () => TP("https://www.aviasales.com", 4114, 100);

type Ctx = { q: string; city: string; checkin: string; checkout: string; url?: string };
const fill = (tpl: string, c: Ctx) => tpl.replace(/\{(q|city|checkin|checkout|url)\}/g, (_, k: keyof Ctx) => encodeURIComponent(c[k] || ""));

// StubHub's search finds nothing for "Bodø/Glimt" or "Atleti" and too much for "1. FC".
const searchName = (s: string) => s.replace(/ø/gi, "o").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^1\. FC /, "").replace(/\bAtleti\b/, "Atletico Madrid").replace(/[^A-Za-z0-9 ]+/g, " ").trim();
// Checked by hand on 30 Dec 2026: no Italian, Brazilian or Turkish home matches
// on StubHub International. Showing the button there leads to "No events".
const STUBHUB_GAPS = ["Europe/Rome", "Europe/Istanbul"];

export function ticketPartners(home: string, away: string, tz: string) {
  const q = `${searchName(home)} ${searchName(away)}`;
  const c: Ctx = { q, city: "", checkin: "", checkout: "" };
  // Checked by hand (Dec 2026): the campaign only accepts stubhub.ie targets and
  // its search lives at /find/s/. Any other host returns "malformed link".
  const list = STUBHUB_GAPS.includes(tz) || tz.startsWith("America/") ? [] : [{ name: "StubHub International", url: `https://stubhubinternational.sjv.io/gRWRRv?u=${encodeURIComponent(`https://www.stubhub.ie/find/s/?q=${encodeURIComponent(q)}`)}` }];
  if (process.env.AFF_FOOTBALLTICKETNET_URL) list.unshift({ name: "Football Ticket Net", url: fill(process.env.AFF_FOOTBALLTICKETNET_URL, c) });
  if (process.env.AFF_SPORTSEVENTS365_URL) list.unshift({ name: "Sports Events 365", url: fill(process.env.AFF_SPORTSEVENTS365_URL, c) });
  if (process.env.AFF_LIVEFOOTBALLTICKETS_URL) list.push({ name: "LiveFootballTickets", url: fill(process.env.AFF_LIVEFOOTBALLTICKETS_URL, c) });
  return list;
}
export function hotelPartner(city: string, checkin: string, checkout: string, lat: number, lon: number) {
  const url = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(city)}&checkin=${checkin}&checkout=${checkout}&group_adults=1&no_rooms=1`;
  const aid = process.env.STAY22_AID;
  const geo = `aid=${encodeURIComponent(aid || "")}&address=${encodeURIComponent(city)}&lat=${lat}&lng=${lon}&checkin=${checkin}&checkout=${checkout}&campaign=match`;
  if (process.env.AFF_BOOKING_URL) return { url: fill(process.env.AFF_BOOKING_URL, { q: city, city, checkin, checkout, url }), tracked: true, map: aid ? `https://www.stay22.com/embed/gm?${geo}` : null };
  if (aid) return { url: `https://www.stay22.com/allez/booking?${geo}`, tracked: true, map: `https://www.stay22.com/embed/gm?${geo}` };
  return { url, tracked: false, map: null };
}
export type ExtraKey = "esim" | "esim2" | "transfer" | "insurance" | "card";
export function extras(): { key: ExtraKey; url: string }[] {
  const l: { key: ExtraKey; url: string }[] = [
    { key: "esim", url: TP("https://airalo.com", 8310, 541) },
    { key: "esim2", url: TP("https://yesim.tech", 5998, 224) },
    { key: "transfer", url: TP("https://gettransfer.com", 4439, 147) },
  ];
  if (process.env.AFF_INSURANCE_URL) l.push({ key: "insurance", url: process.env.AFF_INSURANCE_URL });
  if (process.env.AFF_CARD_URL) l.push({ key: "card", url: process.env.AFF_CARD_URL });
  return l;
}
