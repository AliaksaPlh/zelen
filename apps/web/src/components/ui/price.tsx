import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';
import { asLocale, type Locale } from '@/shared/i18n/locales';

// Integer kopecks, same unit as the product schema. 15050 → "150,50 Br".
export function formatPrice(kopecks: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ru' ? 'ru-BY' : 'en', {
    style: 'currency',
    currency: 'BYN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(kopecks / 100);
}

type PriceProps = {
  kopecks: number;
  className?: string;
};

export function Price({ kopecks, className }: PriceProps): ReactNode {
  const locale = asLocale(useLocale());
  return <span className={className}>{formatPrice(kopecks, locale)}</span>;
}
