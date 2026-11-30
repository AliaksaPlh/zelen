import { apiGet } from '@/api/http';
import type { Locale } from '@/shared/i18n/locales';
import {
  productListFiltersSchema,
  productListResponseSchema,
  productResponseSchema,
  type Product,
  type ProductList,
  type ProductListFilters,
} from '@/shared/schemas/product';

export const productKeys = {
  all: ['products'] as const,
  list: (locale: Locale, filters: ProductListFilters = {}) =>
    [
      ...productKeys.all,
      locale,
      'list',
      productListFiltersSchema.parse(filters),
    ] as const,
  detail: (locale: Locale, slug: string) =>
    [...productKeys.all, locale, 'detail', slug] as const,
};

function productListPath(locale: Locale, filters: ProductListFilters = {}) {
  const parsed = productListFiltersSchema.parse(filters);
  const params = new URLSearchParams();
  params.set('locale', locale);
  if (parsed.category) {
    params.set('category', parsed.category);
  }
  if (parsed.priceRange) {
    params.set('priceRange', parsed.priceRange);
  }
  return `/api/v1/products?${params.toString()}`;
}

export async function fetchProducts(
  locale: Locale,
  filters?: ProductListFilters,
): Promise<ProductList> {
  const body = await apiGet(
    productListPath(locale, filters),
    productListResponseSchema,
  );
  return body.data;
}

export async function fetchProductBySlug(
  locale: Locale,
  slug: string,
): Promise<Product> {
  const params = new URLSearchParams({ locale });
  const body = await apiGet(
    `/api/v1/products/${encodeURIComponent(slug)}?${params.toString()}`,
    productResponseSchema,
  );
  return body.data;
}
