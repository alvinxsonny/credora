import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  cacheOnNavigation: true,
  reloadOnOnline: false,
  disable: process.env.NODE_ENV === "development",
  additionalPrecacheEntries: [
    { url: "/", revision: "v1" },
    { url: "/sign-in", revision: "v1" },
    { url: "/sign-up", revision: "v1" },
    { url: "/dashboard", revision: "v1" },
    { url: "/apply", revision: "v1" },
    { url: "/~offline", revision: "v1" },
  ],
});

const nextConfig: NextConfig = {
  serverExternalPackages: ["ws"],
  cacheComponents: true,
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

export default withSerwist(nextConfig);
