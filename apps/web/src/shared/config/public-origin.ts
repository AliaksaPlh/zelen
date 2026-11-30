// Explicit NEXT_PUBLIC_* wins. On Vercel the deployment host is used so the
// first build does not need the production URL hardcoded ahead of time.

function originFromHost(host: string | undefined): string | undefined {
  if (!host) return undefined;
  const withProtocol = host.includes('://') ? host : `https://${host}`;
  return withProtocol.replace(/\/$/, '');
}

export function deploymentOrigin(): string | undefined {
  const host =
    process.env.VERCEL_ENV === 'production'
      ? (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL)
      : (process.env.VERCEL_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL);
  return originFromHost(host);
}

export function publicAppUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_APP_URL || deploymentOrigin();
}

export function publicApiUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_API_URL || publicAppUrl();
}
