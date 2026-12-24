import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The /books page reads each cached cover from public/ to size its open book.
  outputFileTracingIncludes: { "/books": ["./public/books/covers/**/*"] },
  experimental: { agentUpgrade: "security" },
  images: {
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
};

export default nextConfig;
