import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { LANGS, type Lang, href, t } from "@/lib/i18n";
import { CITIES } from "@/lib/cities";
import { fmtDate, getMatches, matchSlug, picks } from "@/lib/matches";
import { docs } from "@/lib/content";
export const dynamic = "force-dynamic";
const e = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Every Wednesday: writes one DRAFT campaign per language in Brevo. It never
// sends: someone opens Brevo, reads it and presses send.
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const key = process.env.BREVO_API_KEY, sender = process.env.BREVO_SENDER_EMAIL;
  if (!key || !sender) return NextResponse.json({ error: "Brevo is not configured" }, { status: 503 });
  const ms = picks((await getMatches()).matches, 6);
  if (!ms.length) return NextResponse.json({ skipped: "no matches" });
  const res: Record<string, number> = {};
  for (const l of LANGS) {
    const list = Number(process.env[`BREVO_LIST_${l.toUpperCase()}`]); if (!list) continue;
    const r = await fetch("https://api.brevo.com/v3/emailCampaigns", { method: "POST", headers: { "api-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ name: `Weekly ${l} ${new Date().toISOString().slice(0, 10)}`, subject: subject(l, ms), sender: { name: "FanTrip", email: sender }, recipients: { listIds: [list] }, htmlContent: html(l, ms) }) });
    res[l] = r.status; if (!r.ok) console.error("Brevo campaign", l, await r.text());
  }
  return NextResponse.json({ drafts: res });
}
type Ms = ReturnType<typeof picks>;
const subject = (l: Lang, ms: Ms) => (l === "en" ? `${ms[0].home} v ${ms[0].away} and ${ms.length - 1} more trips` : `${ms[0].home} – ${ms[0].away} y ${ms.length - 1} viajes más`);
function html(l: Lang, ms: Ms) {
  const a = (u: string, s: string) => `<a href="${SITE_URL}${u}?utm_source=newsletter&utm_medium=email" style="color:#a8432a;font-weight:bold">${e(s)}</a>`;
  return `<html><body style="font-family:Arial,sans-serif;color:#1c1b18;max-width:560px;margin:auto;padding:20px"><h1 style="font-family:Georgia,serif">${e(l === "en" ? "Worth travelling for" : "Para viajar")}</h1>${ms.map((m) => `<p>${a(href(l, "match", matchSlug(m)), `${m.home} – ${m.away}`)}<br>${e([fmtDate(m.utc, l), m.leagueName, m.city ? CITIES[m.city][l] : ""].filter(Boolean).join(" · "))}</p>`).join("")}<h2 style="font-family:Georgia,serif">${e(t(l).latest)}</h2>${docs("blog", l).slice(0, 2).map((d) => `<p>${a(href(l, "blog", d.slug), d.title)}<br>${e(d.description)}</p>`).join("")}<p style="font-size:12px;color:#5d574d">${e(t(l).match.disclosure)}<br><a href="{{ unsubscribe }}">${l === "en" ? "Unsubscribe" : "Darse de baja"}</a></p></body></html>`;
}
