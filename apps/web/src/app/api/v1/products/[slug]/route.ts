import { getProductBySlug } from '@/server/catalog/catalog.service';
import { apiErrorSchema } from '@/shared/schemas/api-error';
import { productSchema } from '@/shared/schemas/product';

type ProductRouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: ProductRouteContext) {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);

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
