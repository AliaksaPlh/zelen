import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

const httpOrigin = z.url({ protocol: /^https?$/ });

// Public origins only. Do not add secrets under NEXT_PUBLIC_*.
export const env = createEnv({
  server: {},
  client: {
    NEXT_PUBLIC_APP_URL: httpOrigin,
    NEXT_PUBLIC_API_URL: httpOrigin,
  },
  runtimeEnv: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  emptyStringAsUndefined: true,
});
