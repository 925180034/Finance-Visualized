import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["@finance-visualized/knowledge"],
};

export default nextConfig;
