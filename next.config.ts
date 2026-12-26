import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // `next dev` would otherwise generate an AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
