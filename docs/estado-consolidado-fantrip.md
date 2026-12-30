# FanTrip: estado y plan de lanzamiento

**Última actualización:** 30 de diciembre de 2026. Reemplaza la versión del 21 de septiembre.

## 1. Dónde estamos

- **Producción:** https://fantrip-five.vercel.app sigue con la versión de septiembre.
- **Versión nueva:** rama `lanzamiento-v1`, pendiente de aprobación de Cami en https://github.com/CCalivar/FanTrip/pull/2. Al fusionarla con `main`, Vercel la publica.
- **Repo:** https://github.com/CCalivar/FanTrip
- **Idiomas:** inglés en `/`, español en `/es`.

## 2. Qué estaba mal en producción (revisado el 29/12)

| Problema | Efecto | En la rama nueva |
|---|---|---|
| Precios de la home al azar y precios fijos en cada partido, con el texto "live prices" | Engañoso, con riesgo legal y de rechazo en programas de afiliados | Eliminados. Solo se muestran precios que llegan de una API |
| "Saves ~100€", "2 left" e historial de precios dibujado a mano | Igual | Eliminados |
| Año 2026 fijo en las fechas de vuelos y hoteles | Todos los partidos de 2027 abren búsquedas en fechas pasadas | Corregido, con ida y vuelta |
| Un enlace de StubHub lleva a "malformed link" y los otros no tienen ID | Las entradas no generaban comisión en la página de partido | Corregido y probado: abre el partido buscado con nuestro ID |
| Buscador, "See all", "Filter" y botón EN/ES sin función | Parece una web rota | Buscador por equipo, ciudad y competición; idiomas reales |
| Dos de los tres formularios de email no enviaban nada y el tercero decía "You're in!" aunque fallara | Se perdían contactos | Un solo formulario con confirmación por correo (Brevo) |
| Solo 6 partidos por liga | Poco contenido para buscadores | Calendario completo, con página por partido |
| Final de Champions "May 2027" | Dato falso | 5 de junio de 2027, según la UEFA |
| Guías con errores (metro de París y Milán, sector visitante del Emirates) y dos del Mundial ya terminado | Resta confianza | Corregidas; las del Mundial, retiradas con redirección |
| Sin privacidad, cookies ni aviso de afiliación | Incumple la normativa | Páginas creadas. Falta el nombre del responsable |

## 3. APIs

### A. Con precio y enlace de afiliado relacionado

| Servicio | Qué trae | Acceso | Estado |
|---|---|---|---|
| **Aviasales Data API** (Travelpayouts) | Tarifas de vuelo recientes | Gratis, con la cuenta que ya existe | Programado. Falta el token |
| **Stay22** | Mapa de hoteles con precios y enlace a Booking | Gratis, sin aprobación ni tráfico mínimo | Programado. Falta el ID |
| **Viator** | Tours de estadio con precio | Gratis, acceso inmediato | Programado. Falta la clave |
| **Football Ticket Net** | Partidos, disponibilidad y precio de entradas | Gratis para afiliados aprobados, unos dos días | Pedir el alta. La API se programa cuando den la documentación |
| **Sports Events 365** | Lo mismo, con feeds XML/CSV y API | Gratis para afiliados | Pedir el alta |
| **Ticketmaster Discovery** | Eventos | Gratis, 5.000 consultas al día | Segunda fase: cubre poco fútbol de liga |

Descartadas por ahora: **Booking Demand API** (exige contrato), **búsqueda en vivo de Aviasales** (pide 50.000 usuarios al mes), **Hotellook** (cerró en octubre de 2025), **RapidAPI** (se retira: sus enlaces no pagaban).

### B. Solo informativas

| Servicio | Para qué | Uso comercial |
|---|---|---|
| **football-data.org** | Calendario y tablas, 12 competiciones | **Confirmar por escrito.** Sus condiciones no aclaran el uso comercial. Piden citar la fuente (ya está en el pie), una clave por dominio y permiso de los titulares para usar escudos |
| **MET Norway** | Pronóstico a la hora del partido | Sí, citando la fuente |
| **Frankfurter** | Cambio de moneda | Sí |

Descartadas: **API-Football** gratis (solo temporadas 2022 a 2024), **Open-Meteo** gratis y **TheSportsDB** gratis (uso no comercial).

Libertadores y Liga Argentina siguen sin fuente gratuita válida. La opción es el plan de pago de API-Football, desde 19 USD al mes.

## 4. Afiliados

### Relacionados con el partido

| Programa | Comisión | Cookie | Prioridad |
|---|---|---|---|
| Sports Events 365 | 8 % | 45 días | 1 |
| Football Ticket Net | 7 % | 10 días | 1 |
| Viator / GetYourGuide | 8 % | 30 / 31 días | 1 |
| Stay22 (Booking y otros) | Desde el 30 % de la comisión que cobra Stay22 | Según proveedor | 1 |
| LiveFootballTickets (Awin) | 5 % | Ver en Awin | 2 |
| StubHub International (Impact) | Ver en el contrato | Ver en el contrato | Activo |
| Aviasales (Travelpayouts) | Ver en el panel | Ver en el panel | Activo |

### Independientes

Airalo, YeSIM y GetTransfer están activos y sus enlaces funcionan. Heymondo o Chapka y Revolut no aparecen hasta tener ID.

En Inglaterra y Gales la reventa no autorizada de entradas de fútbol es ilegal. La web lo avisa en los partidos de Premier. Conviene confirmar con cada programa qué partidos permite promocionar.

**Cobertura de StubHub, probada el 30/12 con 30 partidos reales:** 22 abren el partido correcto. Los 8 restantes (Italia y Turquía) no se venden ahí, y Flamengo tampoco. En partidos con local italiano, turco o brasileño el botón no aparece y se indica comprar en el club. Por eso Sports Events 365 y Football Ticket Net son la prioridad 1.

### Portada: partidos grandes cerca de tu ciudad (pedido de Cami, 30/12)

La portada lista los partidos grandes desde mañana hasta 30 días. Con ciudad, ordena por distancia y muestra el total aproximado: entrada oficial más barata + vuelo de ida y vuelta, los dos reales, sin hotel ni gastos de gestión. Sin ciudad, ordena por la entrada más barata y no muestra total. Si falta la entrada o el vuelo, se dice cuál. La ciudad se sugiere por la ubicación aproximada de la conexión y se puede cambiar. **El vuelo necesita `TRAVELPAYOUTS_TOKEN`; sin él no hay totales.**

Al 30/12 hay seis partidos con precio oficial verificado. Para cubrir más hace falta la revisión cada 3 días, que ahora mira la misma ventana de 30 días, y la API de Football Ticket Net o Sports Events 365.

### Venta oficial primero (pedido de Cami, 30/12)

La página de partido muestra primero la web oficial del club y después la reventa. Si la revisión encuentra entradas para público general, aparece "Aún hay entradas en la web oficial" con precio y fecha de revisión, también en la portada. El aviso vence a los 4 días si no se vuelve a revisar. Hay 19 clubes con enlace verificado; el resto muestra el texto sin enlace. Estos enlaces no pagan comisión. Decisión de Cami: el estado de las entradas se publica solo; blog y guías pasan por su aprobación. La tarea se activa cuando la web nueva esté publicada.

## 5. Pendientes de Cami, en orden

1. **Vercel Pro (20 USD al mes).** El plan gratuito prohíbe webs cuyo fin principal son enlaces de afiliados.
2. **Dominio propio.** Hace falta para enviar correos con buena entrega, para Search Console y para que aprueben los afiliados.
3. **Responsable legal:** nombre para la página de privacidad y revisión del aviso legal.
4. **Token de Travelpayouts** en Vercel: `TRAVELPAYOUTS_TOKEN`.
5. **Brevo:** cuenta, dos listas, dos plantillas de confirmación y clave.
6. **Altas:** Stay22, Viator, Football Ticket Net y Sports Events 365.
7. **football-data.org:** preguntar por el uso comercial.
8. **Search Console y Bing Webmaster Tools**, con el dominio ya activo. Enviar `/sitemap.xml`.

La lista exacta de variables está en el README.

## 6. SEO y GEO

**Hecho:** una URL por partido y por idioma, canonical y hreflang, sitemap automático, datos estructurados (evento, artículo, migas, preguntas), respuestas directas con fuentes, `llms.txt` que se actualiza solo, RSS, páginas generadas en servidor.

**Después del lanzamiento:** páginas por equipo y por ciudad (lo de mayor potencial), menciones en medios y comunidades de aficionados, revisar en Search Console qué consultas entran.

## 7. Tareas programadas

Aprobadas por Cami el 30/12. Se activan todas cuando la web nueva esté publicada, no antes.

| Tarea | Cuándo | Qué hace |
|---|---|---|
| Blog semanal | Lunes | Investiga, escribe un artículo en los dos idiomas con fuentes y abre una revisión. No publica |
| Correo semanal | Miércoles | Incluido en el código; empieza al publicar y configurar Brevo. Deja dos borradores en Brevo. No envía |
| Control de la web | Viernes | Revisa que carguen partidos, precios y enlaces de afiliados |
| Entradas oficiales | Cada 3 días | Revisa los partidos grandes de los próximos 30 días en la web de cada club y actualiza el estado: a la venta, solo socios, agotado o fecha de apertura |
| Actualización de guías | Primer día del mes | Busca datos vencidos y propone correcciones |

## 8. Decisiones tomadas el 29/12

- Solo precios reales.
- Inglés y español desde el primer día.
- Brevo para el correo.
- Nada se publica ni se envía sin aprobación de Cami. Única excepción (30/12): el estado de las entradas oficiales.
