import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // `next dev` would otherwise generate an AGENTS.md; CLAUDE.md is the only
  // agent instructions file in this repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
