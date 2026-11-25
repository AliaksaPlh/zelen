import type { ReactNode } from 'react';

const bynFormat = new Intl.NumberFormat('ru-BY', {
  style: 'currency',
  currency: 'BYN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Integer kopecks, same unit as the product schema. 15050 → "150,50 Br".
export function formatPrice(kopecks: number): string {
  return bynFormat.format(kopecks / 100);
}

type PriceProps = {
  kopecks: number;
  className?: string;
};

export function Price({ kopecks, className }: PriceProps): ReactNode {
  return <span className={className}>{formatPrice(kopecks)}</span>;
}
