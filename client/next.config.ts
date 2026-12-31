import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'pub-4b5e3034f44b4c28a6dde015c3c459ff.r2.dev',
      },
    ],
  },
};

export default nextConfig;
