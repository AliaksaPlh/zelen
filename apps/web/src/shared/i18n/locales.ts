export const locales = ['ru', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ru';

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}

export function asLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

// Missing query means Russian. An unknown value is rejected by the caller.
export function localeFromQuery(value: string | null): Locale | null {
  if (value === null || value === '') return defaultLocale;
  return isLocale(value) ? value : null;
}

// Unprefixed paths stay Russian. English (and any future locale) gets a prefix.
export function localePath(locale: Locale, href: string): string {
  if (locale === defaultLocale || !href.startsWith('/')) return href;
  return href === '/' ? `/${locale}` : `/${locale}${href}`;
}
