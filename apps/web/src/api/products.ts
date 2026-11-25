import { apiGet } from '@/api/http';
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
  list: (filters: ProductListFilters = {}) =>
    [
      ...productKeys.all,
      'list',
      productListFiltersSchema.parse(filters),
    ] as const,
  detail: (slug: string) => [...productKeys.all, 'detail', slug] as const,
};

function productListPath(filters: ProductListFilters = {}) {
  const parsed = productListFiltersSchema.parse(filters);
  const params = new URLSearchParams();
  if (parsed.category) {
    params.set('category', parsed.category);
  }
  if (parsed.priceRange) {
    params.set('priceRange', parsed.priceRange);
  }
  const query = params.toString();
  return query ? `/api/v1/products?${query}` : '/api/v1/products';
}

export async function fetchProducts(
  filters?: ProductListFilters,
): Promise<ProductList> {
  const body = await apiGet(
    productListPath(filters),
    productListResponseSchema,
  );
  return body.data;
}

export async function fetchProductBySlug(slug: string): Promise<Product> {
  const body = await apiGet(
    `/api/v1/products/${encodeURIComponent(slug)}`,
    productResponseSchema,
  );
  return body.data;
}
