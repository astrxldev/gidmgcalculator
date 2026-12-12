import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["ron-utils"],
  serverExternalPackages: ["enka-network-api"],
  turbopack: {
    rules: {
      "*.svg": { loaders: ["@svgr/webpack"], as: "*.js" },
    },
  },
};

export default config;
