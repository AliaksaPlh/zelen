import { type PriceRange } from './product';

// Lower bound inclusive, upper exclusive, in kopecks.
// 100 BYN is `100-150`. 350 BYN is `350-plus`.
export const priceRangeBounds = {
  'under-100': { minKopecks: 0, maxKopecks: 10_000 },
  '100-150': { minKopecks: 10_000, maxKopecks: 15_000 },
  '150-200': { minKopecks: 15_000, maxKopecks: 20_000 },
  '200-250': { minKopecks: 20_000, maxKopecks: 25_000 },
  '250-350': { minKopecks: 25_000, maxKopecks: 35_000 },
  '350-plus': { minKopecks: 35_000, maxKopecks: null },
} as const satisfies Record<
  PriceRange,
  { minKopecks: number; maxKopecks: number | null }
>;
