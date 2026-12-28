import type { NextConfig } from "next";
import { SITE_URL, SITE_HOST } from "./src/lib/seo";

const nextConfig: NextConfig = {
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: `www.${SITE_HOST}`.replaceAll(".", "\\.") }],
      destination: `${SITE_URL}/:path*`,
      permanent: true,
    }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
