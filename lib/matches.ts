import { cache } from "react";
import { cityForTeam, plain } from "./cities";
import type { Lang } from "./i18n";

// Only real fixture data lives here. There are no prices in this file on
// purpose: prices come from a partner API or are not shown at all.
export const LEAGUES = [
  { slug: "champions-league", code: "CL", name: "Champions League" },
  { slug: "premier-league", code: "PL", name: "Premier League" },
  { slug: "laliga", code: "PD", name: "LaLiga" },
  { slug: "bundesliga", code: "BL1", name: "Bundesliga" },
  { slug: "serie-a", code: "SA", name: "Serie A" },
  { slug: "brasileirao", code: "BSA", name: "Brasileirão" },
] as const;
export const leagueBySlug = (s: string) => LEAGUES.find((l) => l.slug === s);

export type Match = { id: number; home: string; away: string; homeId?: number; awayId?: number; league: string; leagueName: string; utc: string; timed: boolean; stage: string | null; city: string | null; finished: boolean };

const BASE = process.env.FOOTBALL_DATA_BASE || "https://api.football-data.org/v4";
async function api(path: string, revalidate: number) {
  const res = await fetch(`${BASE}${path}`, { headers: { "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY || "" }, next: { revalidate } });
  if (!res.ok) throw new Error(`football-data ${res.status} on ${path}`);
  return res.json();
}
/* eslint-disable @typescript-eslint/no-explicit-any */
function toMatch(m: any, league: { slug: string; name: string }): Match | null {
  const home = m.homeTeam?.shortName || m.homeTeam?.name, away = m.awayTeam?.shortName || m.awayTeam?.name;
  if (!home || !away) return null; // knockout ties before the draw
  return {
    id: m.id, home, away, homeId: m.homeTeam.id, awayId: m.awayTeam.id, league: league.slug, leagueName: league.name, utc: m.utcDate,
    timed: m.status !== "SCHEDULED", stage: m.stage || null,
    // Finals are played on neutral ground, so the "home" club says nothing.
    city: m.stage === "FINAL" ? (league.slug === "champions-league" && m.utcDate.startsWith("2027") ? "madrid" : null) : cityForTeam(`${m.homeTeam.name} ${home}`),
    finished: ["FINISHED", "AWARDED", "CANCELLED"].includes(m.status),
  };
}
export const getMatches = cache(async (): Promise<{ matches: Match[]; ok: boolean }> => {
  const out = await Promise.allSettled(LEAGUES.map(async (l) => (await api(`/competitions/${l.code}/matches?status=SCHEDULED`, 3600)).matches.map((m: any) => toMatch(m, l))));
  const matches = out.flatMap((r) => (r.status === "fulfilled" ? r.value : [])).filter((m): m is Match => !!m && !m.finished && new Date(m.utc) > new Date());
  out.forEach((r) => r.status === "rejected" && console.error(String(r.reason)));
  return { matches: matches.sort((a, b) => a.utc.localeCompare(b.utc)), ok: out.some((r) => r.status === "fulfilled") };
});
export async function getMatch(id: number): Promise<Match | null> {
  const found = (await getMatches()).matches.find((m) => m.id === id);
  if (found) return found;
  try {
    const m = await api(`/matches/${id}`, 21600);
    const l = LEAGUES.find((x) => x.code === m.competition?.code);
    return l ? toMatch(m, l) : null;
  } catch { return null; }
}
export type Row = { pos: number; id: number; team: string; p: number; gd: number; pts: number };
export async function getTable(code: string): Promise<Row[]> {
  try {
    const d = await api(`/competitions/${code}/standings`, 21600);
    const t = d.standings?.find((s: any) => s.type === "TOTAL")?.table || [];
    return t.map((r: any) => ({ pos: r.position, id: r.team.id, team: r.team.shortName || r.team.name, p: r.playedGames, gd: r.goalDifference, pts: r.points }));
  } catch { return []; }
}
/* eslint-enable */
export const slugify = (s: string) => plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const matchSlug = (m: Pick<Match, "id" | "home" | "away">) => `${m.id}-${slugify(m.home)}-vs-${slugify(m.away)}`;

// Editorial pick, computed: two big clubs, or one in Europe, far enough ahead to plan.
const BIG = /real madrid|barca|barcelona|atleti|arsenal|liverpool|man city|man united|chelsea|tottenham|bayern|dortmund|inter\b|\bmilan|juventus|napoli|roma\b|paris|psg|flamengo|palmeiras|benfica|ajax/;
const big = (s: string) => (BIG.test(plain(s)) ? 1 : 0);
const score = (m: Match) => big(m.home) + big(m.away) + (m.league === "champions-league" ? 0.5 : 0) + (m.league !== "brasileirao" ? 0.2 : 0);
/** Main matches from tomorrow to 30 days ahead: the ones on the home page, and the ones whose official sale we check. */
export function week(ms: Match[], n = 24, now = Date.now()) {
  return ms.filter((m) => { const d = (new Date(m.utc).getTime() - now) / 864e5; return d >= 1 && d <= 30; })
    .map((m) => ({ m, s: score(m) })).filter((x) => x.s >= 1).sort((a, b) => b.s - a.s || a.m.utc.localeCompare(b.m.utc)).slice(0, n).map((x) => x.m).sort((a, b) => a.utc.localeCompare(b.utc));
}
export function picks(ms: Match[], n = 6, now = Date.now()) {
  const sorted = ms.filter((m) => { const d = (new Date(m.utc).getTime() - now) / 864e5; return d >= 10 && d <= 75; })
    .map((m) => ({ m, s: score(m) }))
    .filter((x) => x.s >= 1.5).sort((a, b) => b.s - a.s || a.m.utc.localeCompare(b.m.utc));
  const seen = new Set<string>(); const res: Match[] = [];
  for (const { m } of sorted) { if (seen.has(m.home)) continue; seen.add(m.home); res.push(m); if (res.length === n) break; }
  return res.sort((a, b) => a.utc.localeCompare(b.utc));
}
const loc = (l: Lang) => (l === "en" ? "en-GB" : "es-ES");
export const fmtDate = (utc: string, l: Lang, tz = "Europe/Madrid", long = false) =>
  new Intl.DateTimeFormat(loc(l), { timeZone: tz, weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", ...(long ? { year: "numeric" } : {}) }).format(new Date(utc));
export const fmtTime = (utc: string, l: Lang, tz = "Europe/Madrid") => new Intl.DateTimeFormat(loc(l), { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(utc));
/** YYYY-MM-DD of the match in the stadium's time zone, shifted by whole days. */
export function matchDay(utc: string, tz: string, shift = 0) {
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date(utc));
  const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + shift);
  return x.toISOString().slice(0, 10);
}
/** Out the day before (never in the past), back the day after. */
export function tripDates(utc: string, tz: string) {
  const today = matchDay(new Date().toISOString(), tz), eve = matchDay(utc, tz, -1);
  return { out: eve < today ? today : eve, back: matchDay(utc, tz, 1) };
}
export const withinDays = (m: Match, days: number) => new Date(m.utc).getTime() < Date.now() + days * 864e5;
export const isOver = (m: Match) => m.finished || new Date(m.utc).getTime() < Date.now() - 3 * 36e5;
