// `iata` is the airport with a realistic choice of flights, not always the nearest.
// City data used to build flights, hotels, local kick-off time, weather and FX.
// Coordinates are city level (not stadium) on purpose: enough for the forecast
// and hotel map, and nothing to keep up to date when a club changes ground.
export type City = { en: string; es: string; iata: string | null; tz: string; lat: number; lon: number; cur: string };
const c = (en: string, es: string, iata: string | null, tz: string, lat: number, lon: number, cur = "EUR"): City => ({ en, es, iata, tz, lat, lon, cur });
const UK = "Europe/London", ES = "Europe/Madrid", IT = "Europe/Rome", DE = "Europe/Berlin", FR = "Europe/Paris", BR = "America/Sao_Paulo";
export const CITIES: Record<string, City> = {
  london: c("London", "Londres", "LON", UK, 51.51, -0.13, "GBP"), manchester: c("Manchester", "Mánchester", "MAN", UK, 53.48, -2.24, "GBP"),
  liverpool: c("Liverpool", "Liverpool", "LPL", UK, 53.41, -2.98, "GBP"), birmingham: c("Birmingham", "Birmingham", "BHX", UK, 52.49, -1.89, "GBP"),
  newcastle: c("Newcastle", "Newcastle", "NCL", UK, 54.98, -1.61, "GBP"), sunderland: c("Sunderland", "Sunderland", "NCL", UK, 54.91, -1.38, "GBP"),
  nottingham: c("Nottingham", "Nottingham", "EMA", UK, 52.95, -1.15, "GBP"), leeds: c("Leeds", "Leeds", "MAN", UK, 53.8, -1.55, "GBP"),
  brighton: c("Brighton", "Brighton", "LON", UK, 50.82, -0.14, "GBP"), bournemouth: c("Bournemouth", "Bournemouth", "LON", UK, 50.72, -1.88, "GBP"),
  coventry: c("Coventry", "Coventry", "BHX", UK, 52.41, -1.51, "GBP"), ipswich: c("Ipswich", "Ipswich", "LON", UK, 52.06, 1.16, "GBP"),
  hull: c("Hull", "Hull", "MAN", UK, 53.74, -0.33, "GBP"), burnley: c("Burnley", "Burnley", "MAN", UK, 53.79, -2.24, "GBP"),
  wolverhampton: c("Wolverhampton", "Wolverhampton", "BHX", UK, 52.59, -2.13, "GBP"), southampton: c("Southampton", "Southampton", "LON", UK, 50.91, -1.4, "GBP"),
  leicester: c("Leicester", "Leicester", "EMA", UK, 52.64, -1.13, "GBP"), glasgow: c("Glasgow", "Glasgow", "GLA", UK, 55.86, -4.25, "GBP"),
  madrid: c("Madrid", "Madrid", "MAD", ES, 40.42, -3.7), barcelona: c("Barcelona", "Barcelona", "BCN", ES, 41.39, 2.17),
  valencia: c("Valencia", "Valencia", "VLC", ES, 39.47, -0.38), villarreal: c("Villarreal", "Villarreal", "VLC", ES, 39.94, -0.1),
  seville: c("Seville", "Sevilla", "SVQ", ES, 37.39, -5.98), bilbao: c("Bilbao", "Bilbao", "BIO", ES, 43.26, -2.93),
  sansebastian: c("San Sebastián", "San Sebastián", "BIO", ES, 43.32, -1.98), pamplona: c("Pamplona", "Pamplona", "BIO", ES, 42.81, -1.65),
  vigo: c("Vigo", "Vigo", "VGO", ES, 42.24, -8.72), vitoria: c("Vitoria-Gasteiz", "Vitoria", "BIO", ES, 42.85, -2.67),
  girona: c("Girona", "Girona", "GRO", ES, 41.98, 2.82), palma: c("Palma", "Palma", "PMI", ES, 39.57, 2.65), elche: c("Elche", "Elche", "ALC", ES, 38.27, -0.7),
  oviedo: c("Oviedo", "Oviedo", "OVD", ES, 43.36, -5.85), santander: c("Santander", "Santander", "SDR", ES, 43.46, -3.81),
  coruna: c("A Coruña", "A Coruña", "LCG", ES, 43.36, -8.41), malaga: c("Málaga", "Málaga", "AGP", ES, 36.72, -4.42), almeria: c("Almería", "Almería", "LEI", ES, 36.84, -2.46),
  milan: c("Milan", "Milán", "MIL", IT, 45.46, 9.19), monza: c("Monza", "Monza", "MIL", IT, 45.58, 9.27), turin: c("Turin", "Turín", "TRN", IT, 45.07, 7.69),
  rome: c("Rome", "Roma", "ROM", IT, 41.9, 12.5), naples: c("Naples", "Nápoles", "NAP", IT, 40.85, 14.27), florence: c("Florence", "Florencia", "FLR", IT, 43.77, 11.26),
  bergamo: c("Bergamo", "Bérgamo", "BGY", IT, 45.7, 9.67), bologna: c("Bologna", "Bolonia", "BLQ", IT, 44.49, 11.34), udine: c("Udine", "Udine", "TRS", IT, 46.07, 13.24),
  cagliari: c("Cagliari", "Cagliari", "CAG", IT, 39.22, 9.12), genoa: c("Genoa", "Génova", "GOA", IT, 44.41, 8.93), como: c("Como", "Como", "MIL", IT, 45.81, 9.09),
  venice: c("Venice", "Venecia", "VCE", IT, 45.44, 12.32), lecce: c("Lecce", "Lecce", "BDS", IT, 40.35, 18.17), parma: c("Parma", "Parma", "BLQ", IT, 44.8, 10.33),
  verona: c("Verona", "Verona", "VRN", IT, 45.44, 10.99), reggio: c("Reggio Emilia", "Reggio Emilia", "BLQ", IT, 44.7, 10.63), frosinone: c("Frosinone", "Frosinone", "ROM", IT, 41.64, 13.34),
  munich: c("Munich", "Múnich", "MUC", DE, 48.14, 11.58), dortmund: c("Dortmund", "Dortmund", "DUS", DE, 51.51, 7.47), leverkusen: c("Leverkusen", "Leverkusen", "CGN", DE, 51.05, 6.99),
  cologne: c("Cologne", "Colonia", "CGN", DE, 50.94, 6.96), leipzig: c("Leipzig", "Leipzig", "LEJ", DE, 51.34, 12.37), frankfurt: c("Frankfurt", "Fráncfort", "FRA", DE, 50.11, 8.68),
  stuttgart: c("Stuttgart", "Stuttgart", "STR", DE, 48.78, 9.18), freiburg: c("Freiburg", "Friburgo", "BSL", DE, 47.99, 7.84), augsburg: c("Augsburg", "Augsburgo", "MUC", DE, 48.37, 10.9),
  bremen: c("Bremen", "Bremen", "BRE", DE, 53.08, 8.8), mainz: c("Mainz", "Maguncia", "FRA", DE, 49.99, 8.25), sinsheim: c("Sinsheim", "Sinsheim", "FRA", DE, 49.25, 8.88),
  monchengladbach: c("Mönchengladbach", "Mönchengladbach", "DUS", DE, 51.19, 6.44), gelsenkirchen: c("Gelsenkirchen", "Gelsenkirchen", "DUS", DE, 51.52, 7.09),
  hamburg: c("Hamburg", "Hamburgo", "HAM", DE, 53.55, 9.99), berlin: c("Berlin", "Berlín", "BER", DE, 52.52, 13.4), paderborn: c("Paderborn", "Paderborn", "DUS", DE, 51.72, 8.75),
  heidenheim: c("Heidenheim", "Heidenheim", "STR", DE, 48.68, 10.15), elversberg: c("Spiesen-Elversberg", "Spiesen-Elversberg", "FRA", DE, 49.32, 7.12), wolfsburg: c("Wolfsburg", "Wolfsburgo", "HAJ", DE, 52.42, 10.79),
  paris: c("Paris", "París", "PAR", FR, 48.86, 2.35), marseille: c("Marseille", "Marsella", "MRS", FR, 43.3, 5.37), monaco: c("Monaco", "Mónaco", "NCE", FR, 43.74, 7.42), lille: c("Lille", "Lille", "LIL", FR, 50.63, 3.06), lens: c("Lens", "Lens", "LIL", FR, 50.43, 2.83), lyon: c("Lyon", "Lyon", "LYS", FR, 45.76, 4.84),
  lisbon: c("Lisbon", "Lisboa", "LIS", "Europe/Lisbon", 38.72, -9.14), porto: c("Porto", "Oporto", "OPO", "Europe/Lisbon", 41.15, -8.61),
  amsterdam: c("Amsterdam", "Ámsterdam", "AMS", "Europe/Amsterdam", 52.37, 4.9), eindhoven: c("Eindhoven", "Eindhoven", "EIN", "Europe/Amsterdam", 51.44, 5.47), rotterdam: c("Rotterdam", "Róterdam", "RTM", "Europe/Amsterdam", 51.92, 4.48),
  bruges: c("Bruges", "Brujas", "BRU", "Europe/Brussels", 51.21, 3.22), brussels: c("Brussels", "Bruselas", "BRU", "Europe/Brussels", 50.85, 4.35),
  istanbul: c("Istanbul", "Estambul", "IST", "Europe/Istanbul", 41.01, 28.98, "TRY"), bodo: c("Bodø", "Bodø", "BOO", "Europe/Oslo", 67.28, 14.4, "NOK"), linz: c("Linz", "Linz", "VIE", "Europe/Vienna", 48.31, 14.29),
  prague: c("Prague", "Praga", "PRG", "Europe/Prague", 50.08, 14.44, "CZK"), athens: c("Athens", "Atenas", "ATH", "Europe/Athens", 37.98, 23.73), copenhagen: c("Copenhagen", "Copenhague", "CPH", "Europe/Copenhagen", 55.68, 12.57, "DKK"),
  stavanger: c("Stavanger", "Stavanger", "SVG", "Europe/Oslo", 58.97, 5.73, "NOK"), bratislava: c("Bratislava", "Bratislava", "BTS", "Europe/Bratislava", 48.15, 17.11), baku: c("Baku", "Bakú", "GYD", "Asia/Baku", 40.41, 49.87, "AZN"),
  rio: c("Rio de Janeiro", "Río de Janeiro", "RIO", BR, -22.91, -43.17, "BRL"), saopaulo: c("São Paulo", "São Paulo", "SAO", BR, -23.55, -46.63, "BRL"), santos: c("Santos", "Santos", "SAO", BR, -23.96, -46.33, "BRL"),
  bragancapaulista: c("Bragança Paulista", "Bragança Paulista", "SAO", BR, -22.95, -46.54, "BRL"), portoalegre: c("Porto Alegre", "Porto Alegre", "POA", BR, -30.03, -51.22, "BRL"), belohorizonte: c("Belo Horizonte", "Belo Horizonte", "BHZ", BR, -19.92, -43.94, "BRL"),
  salvador: c("Salvador", "Salvador de Bahía", "SSA", "America/Bahia", -12.97, -38.5, "BRL"), fortaleza: c("Fortaleza", "Fortaleza", "FOR", "America/Fortaleza", -3.73, -38.53, "BRL"), curitiba: c("Curitiba", "Curitiba", "CWB", BR, -25.43, -49.27, "BRL"), recife: c("Recife", "Recife", "REC", "America/Recife", -8.05, -34.88, "BRL"), chapeco: c("Chapecó", "Chapecó", "XAP", BR, -27.1, -52.62, "BRL"),
};
// Tested in order against "<full name> <short name>", accents removed.
const TEAMS: [RegExp, string][] = [
  [/arsenal|chelsea|tottenham|west ham|fulham|brentford|crystal palace/, "london"], [/manchester|man (city|united)/, "manchester"], [/liverpool|everton/, "liverpool"], [/aston villa/, "birmingham"], [/newcastle/, "newcastle"], [/sunderland/, "sunderland"], [/nottingham/, "nottingham"], [/leeds/, "leeds"], [/brighton/, "brighton"], [/bournemouth/, "bournemouth"], [/coventry/, "coventry"], [/ipswich/, "ipswich"], [/hull city/, "hull"], [/burnley/, "burnley"], [/wolverhampton|wolves/, "wolverhampton"], [/southampton/, "southampton"], [/leicester/, "leicester"], [/celtic|rangers fc/, "glasgow"],
  [/real madrid|atletico de madrid|atleti\b|rayo vallecano|getafe|leganes/, "madrid"], [/espanyol|fc barcelona|barca/, "barcelona"], [/villarreal/, "villarreal"], [/levante|valencia/, "valencia"], [/sevilla|betis/, "seville"], [/athletic club/, "bilbao"], [/real sociedad/, "sansebastian"], [/osasuna/, "pamplona"], [/celta/, "vigo"], [/alaves/, "vitoria"], [/girona/, "girona"], [/mallorca/, "palma"], [/elche/, "elche"], [/oviedo/, "oviedo"], [/racing/, "santander"], [/deportivo la coruna|la coruna/, "coruna"], [/malaga/, "malaga"], [/almeria/, "almeria"],
  [/monza/, "monza"], [/ac milan|internazionale|\binter\b|\bmilan\b/, "milan"], [/juventus|torino/, "turin"], [/as roma|lazio|\broma\b/, "rome"], [/napoli/, "naples"], [/fiorentina/, "florence"], [/atalanta/, "bergamo"], [/bologna/, "bologna"], [/udinese/, "udine"], [/cagliari/, "cagliari"], [/genoa/, "genoa"], [/como/, "como"], [/venezia/, "venice"], [/lecce/, "lecce"], [/parma/, "parma"], [/hellas|verona/, "verona"], [/sassuolo/, "reggio"], [/frosinone/, "frosinone"],
  [/bayern/, "munich"], [/borussia dortmund|dortmund/, "dortmund"], [/leverkusen/, "leverkusen"], [/koln/, "cologne"], [/leipzig/, "leipzig"], [/frankfurt/, "frankfurt"], [/stuttgart/, "stuttgart"], [/freiburg/, "freiburg"], [/augsburg/, "augsburg"], [/bremen/, "bremen"], [/mainz/, "mainz"], [/hoffenheim/, "sinsheim"], [/gladbach/, "monchengladbach"], [/schalke/, "gelsenkirchen"], [/hamburger|hsv|st\.? pauli/, "hamburg"], [/union berlin|hertha/, "berlin"], [/paderborn/, "paderborn"], [/heidenheim/, "heidenheim"], [/elversberg/, "elversberg"], [/wolfsburg/, "wolfsburg"],
  [/paris saint|psg/, "paris"], [/marseille/, "marseille"], [/monaco/, "monaco"], [/lille/, "lille"], [/\blens\b/, "lens"], [/lyonnais|lyon/, "lyon"], [/benfica|sporting clube de portugal|sporting cp/, "lisbon"], [/fc porto/, "porto"], [/ajax/, "amsterdam"], [/psv/, "eindhoven"], [/feyenoord/, "rotterdam"], [/club brugge/, "bruges"], [/union saint|anderlecht/, "brussels"], [/galatasaray|fenerbahce|besiktas/, "istanbul"], [/bodo/, "bodo"], [/lask/, "linz"], [/slavia praha|sparta praha/, "prague"], [/olympiakos|olympiacos|panathinaikos|aek/, "athens"], [/kobenhavn/, "copenhagen"], [/\bviking\b/, "stavanger"], [/slovan bratislava/, "bratislava"], [/sabah|qarabag/, "baku"],
  [/flamengo|fluminense|botafogo|vasco/, "rio"], [/palmeiras|corinthians|sao paulo/, "saopaulo"], [/santos/, "santos"], [/bragantino/, "bragancapaulista"], [/gremio|internacional/, "portoalegre"], [/mineiro|cruzeiro/, "belohorizonte"], [/bahia|vitoria/, "salvador"], [/fortaleza|ceara/, "fortaleza"], [/paranaense|coritiba/, "curitiba"], [/recife/, "recife"], [/chapecoense/, "chapeco"],
];
export const plain = (s: string) => s.replace(/ø/gi, "o").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function cityForTeam(name: string): string | null {
  const n = plain(name);
  return TEAMS.find(([re]) => re.test(n))?.[1] ?? null;
}
// Departure airports offered in the trip planner.
export const ORIGINS: { iata: string; en: string; es: string; lat: number; lon: number }[] = [
  ...["madrid", "barcelona", "valencia", "seville", "bilbao", "malaga", "palma", "london", "manchester", "birmingham", "paris", "amsterdam", "brussels", "berlin", "munich", "frankfurt", "milan", "rome", "lisbon", "porto", "copenhagen", "saopaulo"].map((k) => ({ iata: CITIES[k].iata!, en: CITIES[k].en, es: CITIES[k].es, lat: CITIES[k].lat, lon: CITIES[k].lon })),
  { iata: "DUB", en: "Dublin", es: "Dublín", lat: 53.35, lon: -6.26 }, { iata: "ZRH", en: "Zurich", es: "Zúrich", lat: 47.37, lon: 8.54 }, { iata: "STO", en: "Stockholm", es: "Estocolmo", lat: 59.33, lon: 18.07 }, { iata: "BUE", en: "Buenos Aires", es: "Buenos Aires", lat: -34.6, lon: -58.38 }, { iata: "NYC", en: "New York", es: "Nueva York", lat: 40.71, lon: -74.01 },
];
