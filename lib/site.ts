// Single source of truth for the canonical base URL. When the custom domain is
// bought, set NEXT_PUBLIC_SITE_URL in Vercel and nothing else has to change.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://fantrip-five.vercel.app").replace(/\/$/, "");
export const CONTACT_EMAIL = "fantrip.affiliates@gmail.com";
// Legal owner shown in the privacy page. Must be filled in before launch.
export const LEGAL_OWNER = process.env.NEXT_PUBLIC_LEGAL_OWNER || "";
export const FINAL_2027 = "2027-06-05"; // UEFA: Estadio Metropolitano, Madrid
