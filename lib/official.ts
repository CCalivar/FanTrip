import fs from "fs";
import path from "path";
import { plain } from "./cities";
import type { Match } from "./matches";
// Official club ticket pages. Every URL was opened by hand on 30 Dec 2026.
// Only add a club after opening its page: a wrong link here is worse than none.
// `members`: the club says league tickets are sold to members only.
const CLUBS: { re: RegExp; url: string; members?: boolean }[] = [
  { re: /real madrid/, url: "https://www.realmadrid.com/en-US/tickets" },
  { re: /barcelona|barca/, url: "https://www.fcbarcelona.com/en/tickets/football" },
  { re: /atleti\b|atletico de madrid/, url: "https://www.atleticodemadrid.com/entradas" },
  { re: /espanyol/, url: "https://www.rcdespanyol.com/es/proximos-partidos" },
  { re: /athletic club|^athletic\b/, url: "https://www.athletic-club.eus/en/tickets/" },
  { re: /arsenal/, url: "https://www.arsenal.com/tickets" },
  { re: /chelsea/, url: "https://www.chelseafc.com/en/tickets/mens-tickets", members: true },
  { re: /man(chester)? city/, url: "https://www.mancity.com/tickets" },
  { re: /man(chester)? united/, url: "https://tickets.manutd.com/" },
  { re: /tottenham/, url: "https://www.tottenhamhotspur.com/tickets/" },
  { re: /newcastle/, url: "https://www.newcastleunited.com/en/tickets" },
  { re: /bayern/, url: "https://fcbayern.com/en/tickets" },
  { re: /dortmund/, url: "https://www.bvb.de/de/de/tickets/ticket-informationen/vorverkaufstermine.html" },
  { re: /leverkusen/, url: "https://www.bayer04.de/en-us/page/tickets" },
  { re: /juventus/, url: "https://www.juventus.com/en/tickets/" },
  { re: /ac milan|^milan\b/, url: "https://www.acmilan.com/en/tickets" },
  { re: /^inter\b|internazionale/, url: "https://www.inter.it/en/tickets" },
  { re: /^roma\b|as roma/, url: "https://www.asroma.com/en/tickets" },
  { re: /palmeiras/, url: "https://www.ingressospalmeiras.com.br/" },
];
export type Status = "available" | "soon" | "members" | "soldout" | "unknown";
export type Official = { status: Status; url: string | null; from: number | null; currency: string; opens: string | null; checked: string | null };
type Entry = { status: Exclude<Status, "unknown">; url?: string; from?: number; currency?: string; opens?: string; checked: string };

// content/official-tickets.json is rewritten by the ticket check every 3 days.
// A result older than MAX_AGE_DAYS is ignored, so if the check stops running the
// site goes back to "look at the official site first" instead of showing old news.
const MAX_AGE_DAYS = 4;
const read = (): Record<string, Entry> => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/official-tickets.json"), "utf8")); } catch (e) { console.error("official-tickets.json", e); return {}; } };

export function official(m: Pick<Match, "id" | "home" | "stage" | "league">): Official {
  const club = m.stage === "FINAL" ? undefined : CLUBS.find((c) => c.re.test(plain(m.home)));
  const e = read()[String(m.id)];
  const base = { url: e?.url || club?.url || null, from: null, currency: "EUR", opens: null, checked: null };
  const age = e ? (Date.now() - new Date(`${e.checked}T00:00:00Z`).getTime()) / 864e5 : Infinity;
  if (e && age >= 0 && age <= MAX_AGE_DAYS) return { ...base, status: e.status, from: e.status === "available" ? e.from ?? null : null, currency: e.currency || "EUR", opens: e.opens || null, checked: e.checked };
  return { ...base, status: club?.members && m.league !== "champions-league" ? "members" : "unknown" };
}
