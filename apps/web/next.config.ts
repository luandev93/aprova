import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone build for the Cloud Run container (see Dockerfile).
  output: "standalone",
};

export default nextConfig;
