import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md is maintained by hand; keep next dev from rewriting it.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
