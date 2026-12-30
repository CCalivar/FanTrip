import { NextResponse } from "next/server";
import { CITIES, ORIGINS } from "@/lib/cities";
import { getMatches, tripDates, week } from "@/lib/matches";
import { fares } from "@/lib/live";
// Cheapest recent return fare from one of our origin cities to each main match.
// A match without a real fare is left out: the page says so instead of guessing.
export async function GET(req: Request) {
  const origin = ORIGINS.find((o) => o.iata === new URL(req.url).searchParams.get("origin"))?.iata;
  if (!origin) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const todo = week((await getMatches()).matches).filter((m) => m.city && CITIES[m.city].iata && CITIES[m.city].iata !== origin);
  const res: Record<string, number> = {};
  for (let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map(async (m) => {
    const c = CITIES[m.city!], { out, back } = tripDates(m.utc, c.tz);
    const f = await fares(origin, c.iata!, out, back);
    if (f.length) res[m.id] = Math.min(...f.map((x) => x.price));
  }));
  return NextResponse.json({ fares: res }, { headers: { "Cache-Control": "public, s-maxage=10800, stale-while-revalidate=10800" } });
}
