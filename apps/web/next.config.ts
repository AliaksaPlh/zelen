import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { publicApiUrl, publicAppUrl } from './src/shared/config/public-origin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const appUrl = publicAppUrl();
const apiUrl = publicApiUrl();

if (!appUrl || !apiUrl) {
  throw new Error(
    'Set NEXT_PUBLIC_APP_URL and NEXT_PUBLIC_API_URL. On Vercel they are derived from the deployment host.',
  );
}

// Inlined into the client bundle. On Vercel these are the deployment origin
// when the variables are not set in the project environment.
process.env.NEXT_PUBLIC_APP_URL = appUrl;
process.env.NEXT_PUBLIC_API_URL = apiUrl;

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_URL: appUrl,
    NEXT_PUBLIC_API_URL: apiUrl,
  },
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

export default withNextIntl(nextConfig);
