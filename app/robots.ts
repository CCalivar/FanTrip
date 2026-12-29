import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
// AI crawlers are welcome: being cited by assistants is part of the plan.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
