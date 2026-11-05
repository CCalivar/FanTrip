# FanTrip — Estado consolidado del proyecto (fuente única de verdad)
**Última actualización:** 21 de septiembre de 2026, por Cowork.

> Este doc reemplaza a los resúmenes sueltos de sesiones anteriores. A partir de la sección 2 refleja verificación REAL del repo y del sitio en vivo, no memoria de chats.

## 1. Qué es
Plataforma de viajes para hinchas de fútbol: entradas + vuelos + hoteles + extras por partido, monetizada con afiliados. Objetivo: convertirse en el buscador de paquetes para partidos más completo del mundo — SEO y GEO al máximo nivel, diseño premium ("viajes/lifestyle", no "estética de IA"), cobertura arrancando por Europa + Sudamérica.
- **Producción:** https://fantrip-five.vercel.app (sin dominio propio todavía)
- **Repo:** https://github.com/CCalivar/FanTrip
- **Owner:** Cami (no programa, trabaja en Atlético de Madrid)
- **Email afiliados:** fantrip.affiliates@gmail.com
- **Stack:** Next.js 16.2.4 (App Router), React 19, TypeScript, CSS inline. `gh` CLI instalado localmente (v2.101.0). `AGENTS.md`/`CLAUDE.md` del repo exige leer `node_modules/next/dist/docs/` antes de tocar código (Next 16 tiene breaking changes).
- **División de trabajo:** Cami consigue APIs de datos y links de afiliados (eSIM, hoteles, tickets, seguros); Cowork construye código, diseño, SEO/GEO y contenido.

## 2. Cómo se trabaja el código — IMPORTANTE, corrige un supuesto de sesiones anteriores

Este doc asumía que **Claude nunca puede pushear directo a GitHub** — eso era cierto solo para esta sesión de Cowork en la nube (tiene un proxy de git que bloquea escribir en este repo específico, confirmado repetidas veces, con mensaje `access denied by the git proxy: ... not in this session's authorized repository set`). **No es cierto para un Claude Code corriendo en la propia compu de Cami**: ese usa la sesión de git/GitHub ya autenticada en su máquina, sin ese proxy de por medio, y sí puede clonar, crear ramas, abrir PRs por API de GitHub y pushear a `main` sin bloqueos — confirmado en la sesión del 21/09.

**Circuito actual (reemplaza al de "zip + Cami aplica en VS Code"):** Cami le pide directamente a su Claude Code local que haga los cambios y pushee. Cowork (esta sesión) sigue siendo útil para investigación, planificación, contenido y como segundo par de ojos sobre lo que hizo el Claude Code local — pero ya no hace falta el paso intermedio del zip para código que el Claude Code local pueda tocar él mismo.

## 3. Estado de `main` — verificado el 21/09

```
577f150 Champions: reemplaza el bracket inventado por uno con datos reales de la API (stage), con placeholder honesto en fase de liga
ff3141e Home: conecta los chips "El Clasico" y "Man Derby" a sus páginas de liga (antes eran enlaces muertos)
1c244f1 Saca el Mundial 2026 (ya finalizado): elimina /world-cup-2026 y sus enlaces de nav/home/footer/sitemap
47abd3a Rediseño premium: aplica la paleta ivory/ink/terracota al resto del sitio
0c9cb55 Merge PR #1 (Fase 1 + Fase 2 parcial: fixes de API keys/logo/guides, rediseño premium, SEO/GEO base, Brasileirão)
```
`npm run build` limpio. Todo esto ya verificado contra el repo real (no es un reporte de segunda mano) — Cowork sincronizó su copia local a este mismo estado.

**Fase 1 y todo lo de Fase 2 construido hasta ahora están en producción.** El rediseño premium ya cubre el sitio completo (home + partido + liga + guías). El Mundial 2026 fue retirado del sitio (tenía sentido: ya terminó, el countdown estaba roto, y Champions League ya es el torneo destacado desde antes).

## 4. Qué datos son reales y cuáles no — CRÍTICO, verificado el 21/09

| Dato | Estado | Detalle |
|---|---|---|
| Fixtures (fecha, rival, liga) | ✅ Real | football-data.org, `FOOTBALL_DATA_API_KEY` activa. Cubre las 6 ligas (CL, PL, LaLiga, Bundesliga, Serie A, Brasileirão). |
| Precios en el listado de partidos (home) | ❌ Inventados | `app/api/matches/route.ts` genera `price`/`drop`/`tripFrom` con `Math.random()`. **Decisión de Cami: dejarlo así por ahora**, hasta que exista el cron de precios (sección 7) — no es un bug, es un placeholder a propósito. |
| Precios en la página de partido (`/match/[id]`) | ⚠️ Fallback, no en vivo | El código sí llama a SeatGeek/Booking/Sky-Scrapper vía RapidAPI, pero **`RAPIDAPI_KEY` no está seteada en Vercel** → siempre cae al fallback hardcodeado. Confirmado empíricamente: los valores que se ven en vivo (ej. StubHub 89€, Ibis 67€) son literales del código, no precios reales. |
| Bracket de Champions League | ✅ Real desde el 21/09 | Antes era un cuadro inventado a mano. Ahora se arma con el campo `stage` real de la API. Hoy (fase de liga, sin eliminatorias definidas) muestra un placeholder honesto en vez de inventar un cuadro. Se arma solo cuando haya sorteo de octavos (~feb 2027) — revisar entonces el `.slice(0,6)` de `app/api/matches/route.ts`, capaz haya que subirlo para no cortar partidos de eliminatorias. |

**Acción para Cami:** setear `RAPIDAPI_KEY` en Vercel (y de paso confirmar que `FOOTBALL_DATA_API_KEY` sigue vigente) para que los precios de la página de partido pasen a ser reales.

## 5. APIs de datos conectadas

| # | Proveedor | Para qué | Env var | ¿Activa en prod? |
|---|---|---|---|---|
| 1 | football-data.org | Fixtures (6 ligas) | `FOOTBALL_DATA_API_KEY` | ✅ Sí |
| 2 | SeatGeek (RapidAPI) | Precios de entradas | `RAPIDAPI_KEY` | ❌ No — fallback |
| 3 | Booking.com (RapidAPI) | Precios de hoteles | `RAPIDAPI_KEY` | ❌ No — fallback |
| 4 | Sky-Scrapper (RapidAPI) | Precios de vuelos | `RAPIDAPI_KEY` | ❌ No — fallback |
| 5 | Mailchimp | Alta de emails (form de alertas en `/match/[id]`) | `MAILCHIMP_API_KEY` + `MAILCHIMP_AUDIENCE_ID` | ⚠️ Conectado en código, pero Mailchimp está dado de baja del v1 (sección 9) |

Las 3 de RapidAPI (2, 3, 4) comparten una sola key — con setear `RAPIDAPI_KEY` en Vercel se activan las tres a la vez.

## 6. Links de afiliados — auditoría del 21/09

**✅ Con ID de tracking real (monetizan hoy):**

| Programa | Producto | Detalle |
|---|---|---|
| Travelpayouts (marker `723474.FT`, vía `tp.media`) | Cuenta madre — Aviasales (vuelos, campaign 100), Airalo (eSIM, p=8310/campaign 541), YeSIM (eSIM, p=5998/campaign 224), GetTransfer (traslados, p=4439/campaign 147) | Todos con tracking real |
| StubHub International (vía Impact.com) | Entradas | `stubhubinternational.sjv.io/gRWRRv` + tag Impact `A7243249` |

**❌ Sin ID de afiliado (links planos, NO generan comisión hoy):**

| Marca | Producto | Estado |
|---|---|---|
| Booking.com | Hoteles | Link plano sin `aid=` — los datos de precio sí vienen de la API, pero el link de salida no monetiza |
| Viagogo | Entradas | Búsqueda plana |
| Ticketmaster | Entradas | Búsqueda plana |
| StubHub.com (genérico, distinto del International que sí monetiza) | Entradas | Búsqueda plana |
| Heymondo | Seguro de viaje | Link plano |
| Chapka | Seguro de viaje | Link plano |
| Revolut | Tarjeta/FX | Link plano, sin código de referido |

**Acción para Cami:** conseguir IDs de afiliado para Booking, los seguros (Heymondo/Chapka), Revolut y las ticketeras genéricas (Viagogo/Ticketmaster/StubHub.com). Es la tarea de mayor impacto directo en ingresos de las que están pendientes hoy.

## 7. Decisión de producto: Champions League como torneo destacado — CONSTRUIDO Y REAL

Reemplaza al banner del Mundial (retirado del sitio, sección 3). Banner con fondo verde bosque/dorado, copy sobre la final volviendo a Madrid (Estadio Metropolitano — el estadio del Atleti — confirmado por búsqueda web, sin día exacto porque UEFA no lo confirmó todavía). El bracket de la página de liga ahora usa datos reales (sección 4) en vez de estar inventado a mano.

## 8. Fase 2 (en curso) — rediseño, SEO/GEO, Sudamérica

### 8.1 Rediseño "premium viajes/lifestyle" — COMPLETO en todo el sitio
`lib/theme.ts`: paleta ivory/ink/terracota (`#F7F4EE`/`#1C1B18`/`#B0492E`, dorado `#C79A4B`, verde bosque `#2B4239`) reemplaza el negro+rojo neón anterior. Aplicado a home, partido, liga, guías y (antes de que se retirara) Mundial. Tipografía `Fraunces` declarada en el token pero no aplicada aún con `next/font/google` — no crítico.

### 8.2 SEO técnico — bases construidas y en vivo
`app/robots.ts` y `app/sitemap.ts` (no existían antes), JSON-LD `Organization` en el layout. **Pendiente:** JSON-LD `SportsEvent`/`Article`/`BreadcrumbList` por página, `hreflang` (depende del i18n de 8.4), Core Web Vitals, y **conectar Google Search Console** (el sitio ya está estable en producción, buen momento).

### 8.3 GEO (Generative Engine Optimization) — arrancado
`public/llms.txt` en vivo. **Pendiente:** contenido en formato "respuesta directa" (FAQ), JSON-LD `FAQPage`.

### 8.4 Geolocalización e i18n ES/EN — plan, sin construir
Sin cambios: usar headers de geolocalización de Vercel (gratis, sin API nueva) para ciudad/moneda por defecto; i18n en subcarpetas `/es/`/`/en/` con `hreflang`.

### 8.5 Expansión Sudamérica

| Torneo | Estado |
|---|---|
| **Brasileirão** | ✅ En vivo — mismo plan gratis de football-data.org (`BSA`), sin costo nuevo |
| **Copa Libertadores** | ⏳ Necesita que Cami consiga una API — football-data.org no la cubre |
| **Liga Profesional Argentina** | ⏳ Mismo caso |

A propósito no se creó página para Libertadores/Liga Argentina sin datos reales (contenido pobre = malo para SEO).

### 8.6 Blog de noticias — plan, sin construir
Sin cambios respecto a la propuesta anterior: 2-3 posts/semana, ángulo "qué significa esto para el hincha que viaja a ver el partido", requiere fuente de noticias real (Cami consigue una API, o se resuelve con búsqueda web en la tarea semanal). Estructura técnica igual a las guías (`content/blog/*.md` + `gray-matter`).

### 8.7 Contenido del Mundial 2026 — a decidir
Las guías `content/guides/world-cup-2026-*.md` siguen existiendo aunque la página `/world-cup-2026` ya se retiró. Pendiente decidir: ¿se jubilan (dejan de listarse en `/guides`) o se mantienen como contenido evergreen de "cómo fue"? No tocado todavía.

## 9. Decisión de producto: lanzar sin registro/alertas — Mailchimp queda fuera del v1
Sin cambios. El formulario de `app/match/[id]/page.tsx` sigue conectado a Mailchimp — pendiente decidir si se saca o se conecta a algo real en la Fase 4 (Supabase + Resend).

## 10. Recomendación técnica: llamadas a APIs externas — cron de precios
**Decidido:** los precios del listado de partidos (hoy `Math.random()`, sección 4) se reemplazan con un cron de 2-4 veces por día que consulta y cachea por combinación de búsqueda (no en vivo por visitante), guardando en Supabase. Mismo mecanismo sirve para price history real (Fase 5) y para la futura pestaña "Recomendados". Sin arrancar todavía.

## 11. Plan de acción (fases)
- **Fase 0 — Verificación: COMPLETADA.**
- **Fase 1 — Deploy urgente: COMPLETADA**, en producción.
- **Fase 2 — Rediseño + SEO/GEO + Sudamérica (EN CURSO):** rediseño 100% del sitio y bases de SEO/GEO en producción, Brasileirão en vivo, bracket de Champions real, Mundial retirado. **Pendiente, en orden de impacto:** (a) setear `RAPIDAPI_KEY` en Vercel — activa precios reales de entradas/vuelos/hoteles; (b) IDs de afiliado faltantes (Booking, seguros, Revolut, ticketeras — sección 6); (c) cron de precios para reemplazar el `Math.random()` del listado (sección 10); (d) conectar Search Console; (e) contenido FAQ/GEO, geolocalización, i18n ES/EN, blog de noticias, contenido Sudamérica, Libertadores/Liga Argentina (necesitan API de Cami), decidir contenido del Mundial (8.7).
- **Fase 3 — Afiliados de alto impacto:** en progreso — ver sección 6, es la tarea de Cami en paralelo.
- **Fase 4 — Registro de usuarios + alertas reales:** sin cambios, Supabase + Resend, ahí se decide qué pasa con el form de Mailchimp.
- **Fase 5 — Crecimiento:** sin cambios.

## 12. Costo estimado
Sin cambios de fondo — Brasileirão no agrega costo. Libertadores/Liga Argentina dependen de qué fuente consiga Cami.

## 13. Estimación de ingresos
Sigue siendo ilustrativa, no una promesa — sin tráfico real todavía. Con el sitio ya estable en producción, conectar Search Console (11.d) es el paso que empieza a dar datos reales en vez de estimaciones genéricas.
