import {
  priceRangeSchema,
  productCategorySchema,
  type PriceRange,
  type ProductCategory,
} from './product';

export const categoryLabels = {
  mono: 'Монобукеты',
  author: 'Авторские букеты',
  gift: 'Подарки',
  postcard: 'Открытки',
} as const satisfies Record<ProductCategory, string>;

export const priceRangeLabels = {
  'under-100': 'до 100',
  '100-150': '100–150',
  '150-200': '150–200',
  '200-250': '200–250',
  '250-350': '250–350',
  '350-plus': '350+',
} as const satisfies Record<PriceRange, string>;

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

export const categoryFilters = productCategorySchema.options.map((value) => ({
  value,
  label: categoryLabels[value],
}));

export const priceRangeFilters = priceRangeSchema.options.map((value) => ({
  value,
  label: priceRangeLabels[value],
}));
