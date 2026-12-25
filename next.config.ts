import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves static files under /<repo>; the workflow sets BASE_PATH.
  output: "export",
  basePath: process.env.BASE_PATH || undefined,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
