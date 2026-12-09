import type { NextConfig } from "next";
import { oldWorldRedirects } from "./lib/worlds/defaults";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Story imports (.docx / .pdf) and long story texts are sent to Server
      // Actions. Vercel's own request limit is 4.5 MB.
      bodySizeLimit: "4mb",
    },
  },
  cacheComponents: true,
  // The placeholder world addresses (/library/world-1 …) moved to the real
  // names (/library/iris …) in work order 5. Permanent (308) redirects keep
  // old links and bookmarks working (decision 0028).
  async redirects() {
    return oldWorldRedirects();
  },
  partialPrefetching: true,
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
