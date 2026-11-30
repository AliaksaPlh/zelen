import { listProducts } from '@/server/catalog/catalog.service';
import { localeFromQuery } from '@/shared/i18n/locales';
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
  const locale = localeFromQuery(url.searchParams.get('locale'));
  if (!locale) {
    return Response.json(
      apiErrorSchema.parse({
        message: 'Invalid catalog filters',
        code: 'invalid_filters',
      }),
      { status: 400 },
    );
  }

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
    data: productListSchema.parse(listProducts(parsed.data, locale)),
  });
}
