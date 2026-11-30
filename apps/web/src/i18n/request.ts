import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { en } from '@/i18n/messages/en';
import { ru } from '@/i18n/messages/ru';

const messages = { ru, en } as const;

export default getRequestConfig(async ({ locale, requestLocale }) => {
  const requested = locale ?? (await requestLocale);
  const active = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale: active,
    messages: messages[active],
  };
});
