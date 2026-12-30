import { NextResponse } from "next/server";
import { ORIGINS } from "@/lib/cities";
import { km } from "@/lib/geo";
// Suggests the closest city from our list using Vercel's approximate location
// headers. Nothing is stored. Too far from every city: no suggestion.
export async function GET(req: Request) {
  const lat = Number(req.headers.get("x-vercel-ip-latitude") || NaN), lon = Number(req.headers.get("x-vercel-ip-longitude") || NaN);
  const best = Number.isFinite(lat) && Number.isFinite(lon) ? ORIGINS.map((o) => ({ iata: o.iata, d: km(o, { lat, lon }) })).sort((a, b) => a.d - b.d)[0] : null;
  return NextResponse.json({ iata: best && best.d <= 150 ? best.iata : null }, { headers: { "Cache-Control": "private, no-store" } });
}
