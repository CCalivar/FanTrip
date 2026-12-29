import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { href } from "@/lib/i18n";
// Double opt-in through Brevo: nobody is on the list until they click the email.
// Env: BREVO_API_KEY, BREVO_LIST_EN, BREVO_LIST_ES, BREVO_DOI_TEMPLATE_EN, BREVO_DOI_TEMPLATE_ES
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const email = typeof b?.email === "string" ? b.email.trim().toLowerCase() : "";
  if (b?.website) return NextResponse.json({ ok: true }); // honeypot
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || b?.consent !== true) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const lang = b.lang === "es" ? "es" : "en", L = lang.toUpperCase();
  const key = process.env.BREVO_API_KEY, list = Number(process.env[`BREVO_LIST_${L}`]), tpl = Number(process.env[`BREVO_DOI_TEMPLATE_${L}`]);
  if (!key || !list || !tpl) { console.error("Brevo is not configured"); return NextResponse.json({ error: "not configured" }, { status: 503 }); }
  try {
    const r = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", { method: "POST", headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ email, includeListIds: [list], templateId: tpl, redirectionUrl: SITE_URL + href(lang, "confirmed"), attributes: { LANG: lang, TOPIC: String(b.topic || "").slice(0, 80) } }) });
    if (!r.ok) { console.error("Brevo", r.status, await r.text()); return NextResponse.json({ error: "provider" }, { status: 502 }); }
    return NextResponse.json({ ok: true });
  } catch (e) { console.error("Brevo", e); return NextResponse.json({ error: "provider" }, { status: 502 }); }
}
