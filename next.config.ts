import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  allowedDevOrigins: ["192.168.1.*"], // lets phones on the same Wi-Fi open the dev server; no effect in production
  redirects: async () => [{ source: "/blog/:path*", destination: "/", permanent: false }],
};

export default config;
