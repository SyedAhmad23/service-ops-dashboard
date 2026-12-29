import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Loaded by Node.js as it is, because it looks for optional native add-ons that a bundle breaks.
  serverExternalPackages: ["ws"],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        // OpenStreetMap refuses tile requests that send no Referer, so "no-referrer" would break the map.
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
        // Browsers ignore this on plain http, so it only takes effect behind TLS.
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    },
    {
      source: "/api/:path*",
      headers: [{ key: "Cache-Control", value: "no-store" }],
    },
  ],
};

export default nextConfig;
