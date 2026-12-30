export type Lang = "en" | "es";
export const LANGS: Lang[] = ["en", "es"];
export const other = (l: Lang): Lang => (l === "en" ? "es" : "en");

const ROUTES = {
  home: { en: "/", es: "/es" },
  league: { en: "/league", es: "/es/liga" },
  match: { en: "/match", es: "/es/partido" },
  guides: { en: "/guides", es: "/es/guias" },
  blog: { en: "/blog", es: "/es/blog" },
  about: { en: "/about", es: "/es/sobre" },
  disclosure: { en: "/affiliate-disclosure", es: "/es/afiliados" },
  privacy: { en: "/privacy", es: "/es/privacidad" },
  confirmed: { en: "/confirmed", es: "/es/confirmado" },
} as const;
export type Route = keyof typeof ROUTES;
export const href = (l: Lang, r: Route, slug?: string | number) => ROUTES[r][l] + (slug !== undefined ? `/${slug}` : "");

const en = {
  nav: { matches: "Matches", guides: "Guides", blog: "Blog", menu: "Main menu" },
  hero: { a: "Pick the match.", b: "We line up the trip.", sub: "Fixtures, tickets, flights and hotels for football in Europe and Brazil, on one page per match." },
  search: { label: "Search a team or city", ph: "Real Madrid, Liverpool, Milan…", all: "All competitions", none: "No matches with that search. Try another team or competition.", more: "Show more matches", results: "matches", down: "Fixtures are not loading right now. Try again in a few minutes." },
  picks: { title: "Worth travelling for", sub: "Big fixtures with enough time left to plan" },
  allMatches: "All matches",
  tbc: "Time to be confirmed",
  local: "local time",
  see: "Plan this trip",
  final: { kicker: "Champions League 2026/27", title: "The final is in Madrid on 5 June 2027", body: "Estadio Metropolitano. Read how tickets are sold and what to book first.", cta: "Read the final guide", key: "champions-league-final-2027-madrid" },
  latest: "From the blog", guidesTitle: "Travel guides", guidesSub: "Tickets, stadiums, money and connectivity for match trips.", blogTitle: "Blog", blogSub: "Football news explained for people who travel to the match.", allGuides: "All guides", allPosts: "All posts",
  table: { title: "Table", pos: "Pos", team: "Team", p: "P", gd: "GD", pts: "Pts" },
  match: {
    when: "Kick-off", where: "City", comp: "Competition", played: "This match has already been played.", playedCta: "See upcoming matches",
    from: "Flying from", trip: "Your trip, step by step", tripSub: "Buy the ticket first. Everything else can be moved.",
    disclosure: "We earn a commission if you buy through links marked “Partner”. The price you pay does not change.",
    partner: "Partner",
    ticket: "Ticket", ticketNo: "Prices are shown on the seller’s site.",
    resale: "Resale marketplace: prices can be above face value.",
    resaleUk: "Premier League: unauthorised resale of football tickets is illegal in England and Wales, and clubs can cancel those tickets. Buy from the club or its official exchange whenever you can.",
    off: {
      name: "Official club site", available: "Still on sale at the official site", availableSub: "Tickets for the general public", from: "from", soon: "Official sale opens on", soonSub: "Wait for it before paying for resale.", members: "Official sale for members only", membersSub: "The club’s site explains how to join.", soldout: "Sold out at the official site", soldoutSub: "Look again: clubs often release returned seats.", unknown: "Look here first", unknownSub: "The club’s own shop is the safest place to buy.", none: "Buy on the home club’s official site", checked: "Checked on", cta: "Go to the official site", tag: "Official tickets on sale", resale: "If you cannot get an official ticket", home: "Official tickets still on sale", homeSub: "Big matches in the next days with seats at the club’s own shop",
    },
    flight: "Flight", flightOut: "Out", flightBack: "back", airport: "Airport", loading: "Looking up fares…", flightNone: "No recent fares for these dates. Search them live:", flightSearch: "Search flights", flightSame: "The match is in or near your city. No flight needed.", flightFrom: "return, from", flightSeen: "Fares found by Aviasales users in recent days. Confirm the price before booking.", direct: "Direct", stop: "stop", stops: "stops", flightTbd: "We do not have an airport for this city yet. Search it live:",
    hotel: "Hotel", hotelSub: "Choose free cancellation: kick-off times move.", hotelCta: "See hotels in", hotelMap: "Show hotels and prices on a map", 
    exp: "While you’re there", expSub: "Stadium tours and things to do in", expFrom: "from",
    extras: "Useful for any trip", extrasSub: "Not specific to this match.",
    know: "Good to know", weather: "Forecast at kick-off", rain: "rain", weatherLater: "The forecast appears nine days before the match.", fx: "Exchange rate", tablePos: "In the table", 
    faq: "Questions about this match", share: "Copy link", copied: "Copied", more: "More matches in",
  },
  extras: { esim: ["Airalo eSIM", "Mobile data abroad, installed before you fly"], esim2: ["YeSIM", "Alternative eSIM, 150+ countries"], transfer: ["GetTransfer", "Airport transfer booked in advance"], insurance: ["Travel insurance", "Check that it covers postponed events"], card: ["Travel card", "Pay abroad without exchange fees"], cta: "See" },
  sub: { title: "One email a week with trips worth taking", titleFor: "Follow", body: "Upcoming matches, new guides and changes to the calendar. Unsubscribe whenever you want.", email: "Your email", consent: "I agree to receive FanTrip’s weekly email and accept the", privacy: "privacy policy", cta: "Sign me up", sending: "Sending…", ok: "Check your inbox and confirm your email to finish.", err: "We could not save your email. Try again in a moment.", bad: "Check the email address and tick the box.", off: "Sign-ups open soon." },
  foot: { tag: "Plan trips to football matches.", leagues: "Competitions", site: "FanTrip", about: "About", disclosure: "How we make money", privacy: "Privacy", cookies: "Cookie settings", data: "Football data provided by the Football-Data.org API. FanTrip is not affiliated with any club or competition." },
  consent: { text: "We use one advertising cookie to attribute purchases made with our partners. The site works the same without it.", yes: "Accept", no: "Reject" },
  article: { min: "min read", updated: "Updated", sources: "Sources", related: "Read next", back: "Back to" },
  nf: { title: "This page does not exist", cta: "Go to matches" },
  crumbs: "Home",
};
type Dict = typeof en;
const es: Dict = {
  nav: { matches: "Partidos", guides: "Guías", blog: "Blog", menu: "Menú principal" },
  hero: { a: "Elige el partido.", b: "Te ordenamos el viaje.", sub: "Calendario, entradas, vuelos y hoteles para ver fútbol en Europa y Brasil, con una página por partido." },
  search: { label: "Busca un equipo o una ciudad", ph: "Real Madrid, Liverpool, Milán…", all: "Todas las competiciones", none: "No hay partidos con esa búsqueda. Prueba otro equipo u otra competición.", more: "Ver más partidos", results: "partidos", down: "El calendario no está cargando. Vuelve a intentarlo en unos minutos." },
  picks: { title: "Para viajar", sub: "Partidos grandes con tiempo de sobra para organizarse" },
  allMatches: "Todos los partidos",
  tbc: "Hora por confirmar",
  local: "hora local",
  see: "Organizar este viaje",
  final: { kicker: "Champions League 2026/27", title: "La final es en Madrid el 5 de junio de 2027", body: "Estadio Metropolitano. Cómo se venden las entradas y qué conviene reservar primero.", cta: "Leer la guía de la final", key: "champions-league-final-2027-madrid" },
  latest: "En el blog", guidesTitle: "Guías de viaje", guidesSub: "Entradas, estadios, dinero y conexión para viajar a un partido.", blogTitle: "Blog", blogSub: "Actualidad del fútbol explicada para quien viaja a ver el partido.", allGuides: "Todas las guías", allPosts: "Todos los artículos",
  table: { title: "Clasificación", pos: "Pos", team: "Equipo", p: "PJ", gd: "DG", pts: "Pts" },
  match: {
    when: "Inicio", where: "Ciudad", comp: "Competición", played: "Este partido ya se jugó.", playedCta: "Ver próximos partidos",
    from: "Vuelas desde", trip: "Tu viaje, paso a paso", tripSub: "Primero la entrada. Todo lo demás se puede mover.",
    disclosure: "Cobramos una comisión si compras desde los enlaces marcados como «Socio». El precio que pagas no cambia.",
    partner: "Socio",
    ticket: "Entrada", ticketNo: "El precio se ve en la web del vendedor.",
    resale: "Plataforma de reventa: el precio puede superar el valor original.",
    resaleUk: "Premier League: en Inglaterra y Gales la reventa no autorizada de entradas de fútbol es ilegal y los clubes pueden anularlas. Siempre que puedas, compra en el club o en su bolsa oficial.",
    off: {
      name: "Web oficial del club", available: "Aún hay entradas en la web oficial", availableSub: "Entradas para público general", from: "desde", soon: "La venta oficial abre el", soonSub: "Espera a que abra antes de pagar reventa.", members: "Venta oficial solo para socios", membersSub: "La web del club explica cómo hacerse socio.", soldout: "Agotado en la web oficial", soldoutSub: "Vuelve a mirar: los clubes suelen liberar asientos devueltos.", unknown: "Mira primero aquí", unknownSub: "La tienda del propio club es el lugar más seguro para comprar.", none: "Compra en la web oficial del club local", checked: "Revisado el", cta: "Ir a la web oficial", tag: "Entradas oficiales a la venta", resale: "Si no consigues entrada oficial", home: "Aún hay entradas oficiales", homeSub: "Partidos grandes de los próximos días con asientos en la tienda del club",
    },
    flight: "Vuelo", flightOut: "Ida", flightBack: "vuelta", airport: "Aeropuerto", loading: "Buscando tarifas…", flightNone: "No hay tarifas recientes para estas fechas. Búscalas en directo:", flightSearch: "Buscar vuelos", flightSame: "El partido es en tu ciudad o cerca. No necesitas vuelo.", flightFrom: "ida y vuelta, desde", flightSeen: "Tarifas encontradas por usuarios de Aviasales en los últimos días. Confirma el precio antes de reservar.", direct: "Directo", stop: "escala", stops: "escalas", flightTbd: "Todavía no tenemos aeropuerto para esta ciudad. Búscalo en directo:",
    hotel: "Hotel", hotelSub: "Elige cancelación gratuita: los horarios cambian.", hotelCta: "Ver hoteles en", hotelMap: "Ver hoteles y precios en el mapa",
    exp: "Ya que estás allí", expSub: "Tours del estadio y planes en", expFrom: "desde",
    extras: "Útil para cualquier viaje", extrasSub: "No depende de este partido.",
    know: "Conviene saber", weather: "Pronóstico a la hora del partido", rain: "lluvia", weatherLater: "El pronóstico aparece nueve días antes del partido.", fx: "Cambio de moneda", tablePos: "En la tabla",
    faq: "Preguntas sobre este partido", share: "Copiar enlace", copied: "Copiado", more: "Más partidos de",
  },
  extras: { esim: ["eSIM de Airalo", "Datos móviles en el extranjero, instalada antes de volar"], esim2: ["YeSIM", "eSIM alternativa, más de 150 países"], transfer: ["GetTransfer", "Traslado al aeropuerto reservado con antelación"], insurance: ["Seguro de viaje", "Comprueba que cubra eventos aplazados"], card: ["Tarjeta de viaje", "Paga fuera sin comisión de cambio"], cta: "Ver" },
  sub: { title: "Un correo por semana con viajes que valen la pena", titleFor: "Seguir", body: "Próximos partidos, guías nuevas y cambios de calendario. Te das de baja cuando quieras.", email: "Tu correo", consent: "Acepto recibir el correo semanal de FanTrip y la", privacy: "política de privacidad", cta: "Quiero recibirlo", sending: "Enviando…", ok: "Revisa tu correo y confirma el alta para terminar.", err: "No pudimos guardar tu correo. Prueba de nuevo en un momento.", bad: "Revisa el correo y marca la casilla.", off: "Pronto abrimos las altas." },
  foot: { tag: "Organiza viajes para ver fútbol.", leagues: "Competiciones", site: "FanTrip", about: "Qué es FanTrip", disclosure: "Cómo ganamos dinero", privacy: "Privacidad", cookies: "Configurar cookies", data: "Datos de fútbol: Football-Data.org API. FanTrip no está vinculado a ningún club ni competición." },
  consent: { text: "Usamos una cookie publicitaria para atribuir las compras hechas con nuestros socios. La web funciona igual sin ella.", yes: "Aceptar", no: "Rechazar" },
  article: { min: "min de lectura", updated: "Actualizado", sources: "Fuentes", related: "Sigue leyendo", back: "Volver a" },
  nf: { title: "Esta página no existe", cta: "Ir a los partidos" },
  crumbs: "Inicio",
};
export const dict: Record<Lang, Dict> = { en, es };
export const t = (l: Lang) => dict[l];
