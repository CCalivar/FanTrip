import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  // Two root layouts (English at /, Spanish at /es) need a global 404.
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      { source: "/travel", destination: "/guides", permanent: true },
      { source: "/world-cup-2026", destination: "/", permanent: true },
      // Guides about events that are over.
      { source: "/guides/champions-league-final-tickets-2026", destination: "/guides/champions-league-final-2027-madrid", permanent: true },
      { source: "/guides/world-cup-2026-tickets-guide", destination: "/guides", permanent: true },
      { source: "/guides/world-cup-2026-usa-travel-guide-european-fans", destination: "/guides", permanent: true },
    ];
  },
};
export default nextConfig;
