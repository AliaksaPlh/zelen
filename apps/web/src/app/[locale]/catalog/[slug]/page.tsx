import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/features/cart/add-to-cart-button';
import { FavoriteButton } from '@/features/catalog/favorite-button';
import { ProductGridReveal } from '@/features/catalog/product-grid-reveal';
import { ProductPhoto } from '@/features/catalog/product-photo';
import {
  getProductBySlug,
  listProducts,
} from '@/server/catalog/catalog.service';
import { Price } from '@/components/ui/price';
import { SectionHeading } from '@/components/ui/section-heading';
import { asLocale } from '@/shared/i18n/locales';
import { riseIn } from '@/shared/lib/rise-in';

const relatedCount = 3;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = asLocale(await getLocale());
  const product = getProductBySlug(slug, locale);
  if (!product) notFound();

  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const locale = asLocale(await getLocale());
  const t = await getTranslations('catalog');
  const common = await getTranslations('common');
  const product = getProductBySlug(slug, locale);
  if (!product) notFound();

  const related = listProducts({ category: product.category }, locale)
    .filter((other) => other.id !== product.id && other.isAvailable)
    .slice(0, relatedCount);

  return (
    <div className="gap-section flex flex-col">
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <ul className="flex flex-col gap-4">
          {product.images.map((image, index) => (
            <li key={image.src}>
              <ProductPhoto image={image} priority={index === 0} />
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-start gap-4 lg:sticky lg:top-28">
          {product.isAvailable ? null : (
            <p
              className="rise-in bg-brand-purple text-background rounded-pill px-3 py-1 text-sm leading-5"
              style={riseIn(0)}
            >
              {common('soldOut')}
            </p>
          )}
          <div className="rise-in" style={riseIn(1)}>
            <SectionHeading as="h1">{product.title}</SectionHeading>
          </div>
          <div className="rise-in" style={riseIn(2)}>
            <Price kopecks={product.price} className="text-2xl" />
          </div>
          <p className="rise-in max-w-xl" style={riseIn(3)}>
            {product.description}
          </p>
          {product.composition ? (
            <section className="rise-in flex flex-col gap-2" style={riseIn(4)}>
              <SectionHeading>{t('composition')}</SectionHeading>
              <p>{product.composition}</p>
            </section>
          ) : null}
          <div
            className="rise-in mt-2 flex flex-wrap items-center gap-3"
            style={riseIn(5)}
          >
            <AddToCartButton product={product} />
            <FavoriteButton productId={product.id} />
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-title"
          className="flex flex-col gap-6"
        >
          <SectionHeading id="related-title">{t('related')}</SectionHeading>
          <ProductGridReveal products={related} />
        </section>
      ) : null}
    </div>
  );
}
