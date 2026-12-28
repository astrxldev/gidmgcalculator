import type { NextConfig } from "next";

import imageSources from "./src/lib/game-image-sources.json";

const config: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: imageSources.map((base) => new URL(base + "**")),
    imageSizes: [16, 32, 48, 64, 96, 128, 192, 256, 384],
  },
  output: process.env.DOCKER_BUILD === "1" ? "standalone" : undefined,
  transpilePackages: ["ron-utils"],
  serverExternalPackages: ["enka-network-api"],
  turbopack: {
    rules: {
      "*.svg": { loaders: ["@svgr/webpack"], as: "*.js" },
    },
  },
};

export default config;
