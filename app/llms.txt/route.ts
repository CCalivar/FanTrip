import { SITE_URL } from "@/lib/site";
import { LANGS, href } from "@/lib/i18n";
import { LEAGUES, getMatches, matchSlug, picks } from "@/lib/matches";
import { docs } from "@/lib/content";
export const revalidate = 21600;
export async function GET() {
  const { matches } = await getMatches();
  const list = (l: "en" | "es", k: "guides" | "blog") => docs(k, l).map((d) => `- [${d.title}](${SITE_URL}${href(l, k, d.slug)}): ${d.description}`).join("\n");
  const body = `# FanTrip

> FanTrip has one page per football match with kick-off in local time, where to buy tickets, flights, hotels and practical information for travelling fans. Available in English and Spanish.

FanTrip is an affiliate site. It does not sell tickets, flights or hotels; purchases happen on partner sites. Fixtures and tables come from football-data.org. Flight fares are recent fares from Aviasales and must be confirmed before booking. If FanTrip has no real price, it shows none.

## Competitions
${LEAGUES.map((l) => `- [${l.name}](${SITE_URL}${href("en", "league", l.slug)})`).join("\n")}

## Upcoming matches worth travelling for
${picks(matches, 10).map((m) => `- [${m.home} vs ${m.away}](${SITE_URL}${href("en", "match", matchSlug(m))}): ${m.leagueName}, ${m.utc.slice(0, 10)}`).join("\n") || "- See the competition pages"}
${LANGS.map((l) => `
## ${l === "en" ? "Guides (English)" : "Guías (español)"}
${list(l, "guides")}

## ${l === "en" ? "Blog (English)" : "Blog (español)"}
${list(l, "blog")}`).join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
