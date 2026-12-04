import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // project lives on an external drive: the dev FS cache causes a recompile/reload loop
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
