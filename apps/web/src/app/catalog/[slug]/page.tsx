import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { AddToCartButton } from '@/features/cart/add-to-cart-button';
import { FavoriteButton } from '@/features/catalog/favorite-button';
import { getProductBySlug } from '@/server/catalog/catalog.service';
import { Price } from '@/components/ui/price';
import { SectionHeading } from '@/components/ui/section-heading';
import type { ProductImage } from '@/shared/schemas/product';

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <ul className="flex flex-col gap-4">
        {product.images.map((image, index) => (
          <li key={image.src}>
            <ProductPhoto image={image} priority={index === 0} />
          </li>
        ))}
      </ul>

      <div className="flex flex-col items-start gap-4">
        {product.isAvailable ? null : (
          <p className="bg-brand-purple text-background rounded-pill px-3 py-1 text-sm leading-5">
            Нет в наличии
          </p>
        )}
        <SectionHeading as="h1">{product.title}</SectionHeading>
        <Price kopecks={product.price} className="text-2xl" />
        <p className="max-w-xl">{product.description}</p>
        {product.composition ? (
          <section className="flex flex-col gap-2">
            <SectionHeading>Состав</SectionHeading>
            <p>{product.composition}</p>
          </section>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <AddToCartButton product={product} />
          <FavoriteButton productId={product.id} />
        </div>
      </div>
    </div>
  );
}

function ProductPhoto({
  image,
  priority,
}: {
  image: ProductImage;
  priority: boolean;
}) {
  return (
    <div className="bg-brand-purple/10 rounded-card relative aspect-[4/5] overflow-hidden">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 480px, 100vw"
        className="object-cover"
      />
    </div>
  );
}
