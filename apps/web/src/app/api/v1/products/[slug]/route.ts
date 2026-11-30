import { getProductBySlug } from '@/server/catalog/catalog.service';
import { localeFromQuery } from '@/shared/i18n/locales';
import { apiErrorSchema } from '@/shared/schemas/api-error';
import { productSchema } from '@/shared/schemas/product';

type ProductRouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: ProductRouteContext) {
  const { slug } = await context.params;
  const locale = localeFromQuery(
    new URL(_request.url).searchParams.get('locale'),
  );
  if (!locale) {
    return Response.json(
      apiErrorSchema.parse({
        message: 'Invalid catalog filters',
        code: 'invalid_filters',
      }),
      { status: 400 },
    );
  }

  const product = getProductBySlug(slug, locale);

  if (!product) {
    return Response.json(
      apiErrorSchema.parse({
        message: 'Product not found',
        code: 'not_found',
      }),
      { status: 404 },
    );
  }

  return Response.json({ data: productSchema.parse(product) });
}
