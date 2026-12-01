import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Price } from '@/components/ui/price';
import { Link } from '@/i18n/navigation';
import { clipsPrintedMargin } from '@/features/catalog/postcard-frame';
import { isModifiedClick } from '@/shared/lib/is-modified-click';
import type { Product } from '@/shared/schemas/product';

export function ProductCard({
  product,
  priority = false,
  headingLevel: Heading = 'h2',
  onPreview,
}: {
  product: Product;
  priority?: boolean;
  headingLevel?: 'h2' | 'h3';
  onPreview?: (product: Product) => void;
}) {
  const t = useTranslations('common');
  const image = product.images[0];

  return (
    <article className="group">
      <Link
        href={`/catalog/${product.slug}`}
        onClick={(event) => {
          if (!onPreview || isModifiedClick(event)) return;
          event.preventDefault();
          onPreview(product);
        }}
        className={[
          'hover:text-brand-green flex flex-col gap-3 no-underline',
          product.isAvailable ? 'text-ink' : 'text-ink/70',
        ].join(' ')}
      >
        <div className="bg-brand-purple/10 rounded-card relative isolate aspect-square overflow-hidden transition-[translate,box-shadow] duration-300 ease-out group-hover:shadow-[0_18px_36px_-18px_rgb(92_34_67/0.55)] motion-safe:group-hover:-translate-y-1">
          {image ? (
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 300px, 50vw"
              className={[
                'object-cover transition-transform duration-700 ease-out',
                clipsPrintedMargin(image.src)
                  ? 'scale-[1.28] motion-safe:group-hover:scale-[1.34]'
                  : 'motion-safe:group-hover:scale-105',
                product.isAvailable ? undefined : 'grayscale',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          ) : null}
          {product.isAvailable ? null : (
            <span className="bg-brand-purple text-background rounded-pill absolute top-3 left-3 px-3 py-1 text-sm leading-5">
              {t('soldOut')}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Heading className="font-display text-lg leading-tight font-semibold">
            {product.title}
          </Heading>
          <Price kopecks={product.price} />
        </div>
      </Link>
    </article>
  );
}
