import { defineRouting } from 'next-intl/routing';
import { defaultLocale, locales } from '@/shared/i18n/locales';

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
  // The shop is in Minsk. The URL chooses the language; the browser language does not.
  localeDetection: false,
});
