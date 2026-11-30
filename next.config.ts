import type { NextConfig } from "next";

// Static export: every route is generated at build time into ./out, which Cloudflare serves as
// static assets (see wrangler.jsonc). There is no server, so next/image runs unoptimised.
const nextConfig: NextConfig = {
  output: "export",
  turbopack: { root: __dirname },
  images: { unoptimized: true },
};

export default nextConfig;
