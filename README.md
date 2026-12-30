# FanTrip

One page per football match: tickets, flights and hotels in booking order. English at `/`, Spanish at `/es`. Next.js 16.

## Environment variables (Vercel, Settings, Environment Variables)

| Variable | What it switches on | Needed |
|---|---|---|
| `FOOTBALL_DATA_API_KEY` | Fixtures and tables | Yes |
| `NEXT_PUBLIC_SITE_URL` | Own domain in canonicals, sitemap and emails | With the domain |
| `NEXT_PUBLIC_LEGAL_OWNER` | Name of the data controller in the privacy page | Yes, legal |
| `TRAVELPAYOUTS_TOKEN` | Real flight fares, linked to our affiliate account | Recommended |
| `STAY22_AID` | Hotel map with prices and paid Booking link | Recommended |
| `AFF_BOOKING_URL` | Paid Booking link through another network, `{url}` = target | Alternative |
| `VIATOR_API_KEY` | Stadium tours with price and paid link | Recommended |
| `AFF_FOOTBALLTICKETNET_URL`, `AFF_SPORTSEVENTS365_URL`, `AFF_LIVEFOOTBALLTICKETS_URL` | Extra ticket sellers, `{q}` = teams | When approved |
| `AFF_INSURANCE_URL`, `AFF_CARD_URL` | Insurance and card partners | When approved |
| `BREVO_API_KEY`, `BREVO_LIST_EN`, `BREVO_LIST_ES`, `BREVO_DOI_TEMPLATE_EN`, `BREVO_DOI_TEMPLATE_ES` | Email sign-up with double opt-in | Yes, for alerts |
| `BREVO_SENDER_EMAIL`, `CRON_SECRET` | Weekly email draft, Wednesdays | Yes, for alerts |
| `GOOGLE_SITE_VERIFICATION` | Search Console | Recommended |

Without a variable, its block is hidden or falls back to a plain link. No price is ever invented.

In Brevo, create two text contact attributes: `LANG` and `TOPIC`.

## Content

`content/{guides,blog}/{en,es}/<key>.md`. The same file name in both folders links the two languages. `slug` is the public URL. `draft: true` or a future `date` keeps a post offline.

Rules: every fact in a blog post has a link in `sources`; no invented prices; both languages in the same change; changes go through a pull request.

## Official tickets

The home page board (`components/client.tsx`, `Board`) lists the main matches from tomorrow to 30 days ahead. With a departure city it sorts by distance and adds the official ticket price to the cheapest return fare; without one it sorts by ticket price. A total appears only when both prices are real.

The match page always shows the home club's own shop before resale. Club pages live in `lib/official.ts`; add one only after opening it.

`content/official-tickets.json` holds the result of the check that runs every 3 days, keyed by match id: `status` (`available`, `soon`, `members`, `soldout`), `checked` (YYYY-MM-DD), and optionally `from`, `currency`, `opens`, `url`. `/api/ticket-watch` lists the matches to check. Results expire after 4 days. Write `available` only if the club's page sells to the general public; if in doubt, leave the match out.
