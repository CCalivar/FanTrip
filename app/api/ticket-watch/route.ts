import { NextResponse } from "next/server";
import { getMatches, week } from "@/lib/matches";
import { official } from "@/lib/official";
export const revalidate = 3600;
// Work list for the ticket check: the main matches of the next 10 days, with the
// club page to open and what we currently say about each one.
export async function GET() {
  const { matches, ok } = await getMatches();
  return NextResponse.json({ ok, matches: week(matches, 15).map((m) => ({ id: m.id, home: m.home, away: m.away, competition: m.leagueName, utc: m.utc, official: official(m) })) });
}
