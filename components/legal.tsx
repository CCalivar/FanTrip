import type { Metadata } from "next";
import Link from "next/link";
import { type Lang, type Route, href, other, t } from "@/lib/i18n";
import { CONTACT_EMAIL, LEGAL_OWNER } from "@/lib/site";
import { Crumbs, Page, alternates } from "./shell";
type K = "about" | "disclosure" | "privacy";
const who = (l: Lang) => LEGAL_OWNER || (l === "en" ? "FanTrip" : "FanTrip");
const TEXT: Record<K, Record<Lang, { title: string; desc: string; body: [string, string][] }>> = {
  about: {
    en: { title: "About FanTrip", desc: "What FanTrip does, where its data comes from and how it earns money.", body: [
      ["What it does", "FanTrip has one page per match. It puts the kick-off time, tickets, flights and hotels in the order you should book them. We do not sell anything: every purchase happens on the partner’s site."],
      ["Where the data comes from", "Fixtures and tables come from football-data.org. Flight fares come from Aviasales, weather from MET Norway and exchange rates from Frankfurter. When we do not have a real price, we do not show one."],
      ["How it earns money", "Some links pay us a commission. They are marked “Partner”."]] },
    es: { title: "Qué es FanTrip", desc: "Qué hace FanTrip, de dónde salen los datos y cómo gana dinero.", body: [
      ["Qué hace", "FanTrip tiene una página por partido. Reúne horario, entradas, vuelos y hoteles en el orden en que conviene reservarlos. No vendemos nada: cada compra se hace en la web del socio."],
      ["De dónde salen los datos", "El calendario y las tablas vienen de football-data.org. Las tarifas de vuelo, de Aviasales; el tiempo, de MET Norway, y el cambio de moneda, de Frankfurter. Si no tenemos un precio real, no mostramos ninguno."],
      ["Cómo gana dinero", "Algunos enlaces nos pagan una comisión. Están marcados como «Socio»."]] },
  },
  disclosure: {
    en: { title: "How we make money", desc: "FanTrip is funded by affiliate commissions. This is how they work.", body: [
      ["Affiliate links", "Links marked “Partner” carry an identifier. If you buy after clicking, the partner pays us a commission. You pay the same price."],
      ["Current partners", "StubHub International, Aviasales, Airalo, YeSIM and GetTransfer. On match pages, any other paid link also carries the “Partner” label."],
      ["Resale tickets", "StubHub International is a resale marketplace. Prices can be higher than face value, and some clubs restrict resale or print names on tickets. Always check the official club site first."],
      ["What we do not do", "We do not show invented discounts, countdowns or “last units” messages."]] },
    es: { title: "Cómo ganamos dinero", desc: "FanTrip se financia con comisiones de afiliación. Así funcionan.", body: [
      ["Enlaces de afiliación", "Los enlaces marcados como «Socio» llevan un identificador. Si compras después de hacer clic, el socio nos paga una comisión. Tú pagas el mismo precio."],
      ["Socios actuales", "StubHub International, Aviasales, Airalo, YeSIM y GetTransfer. En las páginas de partido, cualquier otro enlace pagado también lleva la etiqueta «Socio»."],
      ["Entradas de reventa", "StubHub International es una plataforma de reventa. Los precios pueden superar el valor original, y algunos clubes limitan la reventa o emiten entradas nominativas. Mira siempre antes la web oficial del club."],
      ["Lo que no hacemos", "No mostramos descuentos inventados, cuentas atrás ni mensajes de «últimas unidades»."]] },
  },
  privacy: {
    en: { title: "Privacy", desc: "What personal data FanTrip uses, why, and how to remove it.", body: [
      ["Who is responsible", `${who("en")}. Contact: ${CONTACT_EMAIL}.`],
      ["Newsletter", "If you sign up, we store your email, your language and the team, competition or guide you signed up from. The legal basis is your consent, confirmed by email. Brevo stores the list and sends the emails on our behalf. You can unsubscribe from any email, and we delete your data on request."],
      ["Cookies", "Until you accept, we load no advertising cookies. If you accept, we load Impact’s tag, which attributes purchases to our links. You can change your mind under “Cookie settings” in the footer. To suggest a departure city we use the approximate location of your connection, provided by Vercel; we do not store it. We save your departure city and your cookie choice in your browser. Visits are measured with Vercel Web Analytics, which does not use cookies."],
      ["Partner sites", "When you open a partner’s site or load the hotel map, that company’s own privacy policy applies."],
      ["Your rights", `You can ask to access, correct, delete, restrict or export your data, or object to its use, by writing to ${CONTACT_EMAIL}. You can also complain to your data protection authority; in Spain it is the AEPD (aepd.es).`]] },
    es: { title: "Privacidad", desc: "Qué datos personales usa FanTrip, para qué y cómo borrarlos.", body: [
      ["Responsable", `${who("es")}. Contacto: ${CONTACT_EMAIL}.`],
      ["Correo semanal", "Si te das de alta, guardamos tu correo, tu idioma y el equipo, la competición o la guía desde donde te apuntaste. La base legal es tu consentimiento, que confirmas por correo. Brevo guarda la lista y envía los correos en nuestro nombre. Puedes darte de baja desde cualquier correo y borramos tus datos si lo pides."],
      ["Cookies", "Hasta que aceptas, no cargamos cookies publicitarias. Si aceptas, cargamos la etiqueta de Impact, que atribuye las compras a nuestros enlaces. Puedes cambiar de opinión en «Configurar cookies», al pie. Para sugerirte una ciudad de salida usamos la ubicación aproximada de tu conexión, que nos da Vercel; no la guardamos. En tu navegador guardamos la ciudad de salida y tu elección de cookies. Las visitas se miden con Vercel Web Analytics, que no usa cookies."],
      ["Webs de socios", "Cuando abres la web de un socio o cargas el mapa de hoteles, se aplica la política de privacidad de esa empresa."],
      ["Tus derechos", `Puedes pedir acceso, corrección, borrado, limitación o copia de tus datos, u oponerte a su uso, escribiendo a ${CONTACT_EMAIL}. También puedes reclamar ante la AEPD (aepd.es).`]] },
  },
};
export const legalMeta = (l: Lang, k: K): Metadata => ({ title: TEXT[k][l].title, description: TEXT[k][l].desc, alternates: alternates(l, k as Route) });
export function Legal({ lang, k }: { lang: Lang; k: K }) {
  const x = TEXT[k][lang];
  return <Page lang={lang} alt={href(other(lang), k)}><div className="phead"><div className="wrap"><Crumbs lang={lang} items={[{ name: x.title, url: href(lang, k) }]} /><h1>{x.title}</h1><p className="lead">{x.desc}</p></div></div><div className="wrap sec"><div className="prose">{x.body.map(([h, p]) => <div key={h}><h2>{h}</h2><p style={{ marginTop: ".6em" }}>{p}</p></div>)}</div></div></Page>;
}
export function Confirmed({ lang }: { lang: Lang }) {
  const e = lang === "en";
  return <Page lang={lang} alt={href(other(lang), "confirmed")}><div className="phead"><div className="wrap"><h1>{e ? "Your email is confirmed" : "Tu correo está confirmado"}</h1><p className="lead">{e ? "You will get the next weekly email." : "Vas a recibir el próximo correo semanal."}</p><p style={{ marginTop: 20 }}><Link className="btn" href={href(lang, "home")}>{t(lang).nf.cta}</Link></p></div></div></Page>;
}
export function Missing({ lang }: { lang: Lang }) {
  return <Page lang={lang} alt={href(other(lang), "home")}><div className="phead"><div className="wrap"><h1>{t(lang).nf.title}</h1><p style={{ marginTop: 20 }}><Link className="btn" href={href(lang, "home")}>{t(lang).nf.cta}</Link></p></div></div></Page>;
}
