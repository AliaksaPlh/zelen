import {
  priceRangeSchema,
  productCategorySchema,
  productListFiltersSchema,
  type PriceRange,
  type ProductCategory,
  type ProductListFilters,
} from '@/shared/schemas/product';

type SearchParamValue = string | string[] | undefined;

export type CatalogSearchParams = Record<string, SearchParamValue>;

function firstString(value: SearchParamValue): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined || raw === '') return undefined;
  return raw;
}

export function catalogFilters(input: {
  category?: ProductCategory;
  priceRange?: PriceRange;
}): ProductListFilters {
  return productListFiltersSchema.parse({
    ...(input.category ? { category: input.category } : {}),
    ...(input.priceRange ? { priceRange: input.priceRange } : {}),
  });
}

// Unknown values are dropped so a bad query still opens the full catalog.
export function parseCatalogSearchParams(
  searchParams: CatalogSearchParams,
): ProductListFilters {
  const category = productCategorySchema.safeParse(
    firstString(searchParams.category),
  );
  const priceRange = priceRangeSchema.safeParse(
    firstString(searchParams.priceRange),
  );

  return catalogFilters({
    ...(category.success ? { category: category.data } : {}),
    ...(priceRange.success ? { priceRange: priceRange.data } : {}),
  });
}

export function parseCatalogLocationSearch(search: string): ProductListFilters {
  const params = new URLSearchParams(search);
  return parseCatalogSearchParams({
    category: params.get('category') ?? undefined,
    priceRange: params.get('priceRange') ?? undefined,
  });
}

export function catalogHref(filters: ProductListFilters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.priceRange) params.set('priceRange', filters.priceRange);
  const query = params.toString();
  return query ? `/catalog?${query}` : '/catalog';
}

export function sameCatalogFilters(
  left: ProductListFilters,
  right: ProductListFilters,
): boolean {
  return (
    left.category === right.category && left.priceRange === right.priceRange
  );
}
