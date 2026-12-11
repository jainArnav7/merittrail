import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/merittrail",
  assetPrefix: "/merittrail/",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
