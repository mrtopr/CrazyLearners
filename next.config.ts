import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  staticPageGenerationTimeout: 180,
  experimental: {
    cpus: 4,
  },
};

export default nextConfig;
