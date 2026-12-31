import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
  images: {
    remotePatterns: [
      new URL('https://kitalabel-bucket.s3.ap-southeast-3.amazonaws.com'),
      new URL('http://localhost:9000')
    ]
  }
};

export default nextConfig;
