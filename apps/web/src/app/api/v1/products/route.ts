import { listProducts } from '@/server/catalog/catalog.service';
import { apiErrorSchema } from '@/shared/schemas/api-error';
import {
  productListFiltersSchema,
  productListSchema,
} from '@/shared/schemas/product';

function emptyToUndefined(value: string | null) {
  if (value === null || value === '') {
    return undefined;
  }
  return value;
}

export function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = productListFiltersSchema.safeParse({
    category: emptyToUndefined(url.searchParams.get('category')),
    priceRange: emptyToUndefined(url.searchParams.get('priceRange')),
  });

  if (!parsed.success) {
    return Response.json(
      apiErrorSchema.parse({
        message: 'Invalid catalog filters',
        code: 'invalid_filters',
      }),
      { status: 400 },
    );
  }

  return Response.json({
    data: productListSchema.parse(listProducts(parsed.data)),
  });
}
