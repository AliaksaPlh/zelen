// Fail dev and build when required public env vars are missing.
import './src/shared/config/env';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
