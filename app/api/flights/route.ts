import { NextResponse } from "next/server";
import { CITIES, ORIGINS } from "@/lib/cities";
import { getMatch, matchDay } from "@/lib/matches";
import { flightHome, flightLink } from "@/lib/affiliates";
import { fares } from "@/lib/live";
const AIRLINES: Record<string, string> = { VY: "Vueling", IB: "Iberia", FR: "Ryanair", U2: "easyJet", UX: "Air Europa", BA: "British Airways", LH: "Lufthansa", AF: "Air France", KL: "KLM", TP: "TAP Air Portugal", W6: "Wizz Air", W4: "Wizz Air Malta", AZ: "ITA Airways", LX: "Swiss", SN: "Brussels Airlines", OS: "Austrian", EW: "Eurowings", TK: "Turkish Airlines", SK: "SAS", DY: "Norwegian", HV: "Transavia", TO: "Transavia France", V7: "Volotea", EI: "Aer Lingus", LS: "Jet2", G3: "GOL", LA: "LATAM", AD: "Azul", AR: "Aerolíneas Argentinas", PC: "Pegasus", D8: "Norwegian", I2: "Iberia Express", YW: "Air Nostrum" };
// Input is a match id and an origin from our own list, never free text.
export async function GET(req: Request) {
  const s = new URL(req.url).searchParams;
  const id = Number(s.get("match")), origin = ORIGINS.find((o) => o.iata === s.get("origin"))?.iata;
  if (!Number.isInteger(id) || id <= 0 || !origin) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const m = await getMatch(id), c = m?.city ? CITIES[m.city] : null;
  if (!m || !c?.iata) return s.get("go") ? NextResponse.redirect(flightHome()) : NextResponse.json({ fares: [], url: flightHome() });
  const out = matchDay(m.utc, c.tz, -1), back = matchDay(m.utc, c.tz, 1), url = flightLink(origin, c.iata, out, back);
  if (s.get("go")) return NextResponse.redirect(url);
  const f = await fares(origin, c.iata, out, back);
  return NextResponse.json({ url, fares: f.map((x) => ({ price: x.price, airline: AIRLINES[x.airline] || x.airline, stops: x.stops, url: flightLink(origin, c.iata!, out, back, x.link) })) }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=10800" } });
}
