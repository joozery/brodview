import type { NextConfig } from "next";

const assetUrl = process.env.NEXT_PUBLIC_ASSET_URL ? new URL(process.env.NEXT_PUBLIC_ASSET_URL) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // images are served from the Cloudflare R2 bucket
  images: assetUrl ? { remotePatterns: [{ protocol: "https", hostname: assetUrl.hostname, pathname: "/images/**" }] } : undefined,
  experimental: {
    // project lives on an external drive: the dev FS cache causes a recompile/reload loop
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
