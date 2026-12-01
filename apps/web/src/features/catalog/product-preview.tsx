'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AddToCartButton } from '@/features/cart/add-to-cart-button';
import { clipsPrintedMargin } from '@/features/catalog/postcard-frame';
import { FavoriteButton } from '@/features/catalog/favorite-button';
import { Button } from '@/components/ui/button';
import { ArrowIcon } from '@/components/ui/line-icons';
import { Price } from '@/components/ui/price';
import type { Product } from '@/shared/schemas/product';

export function ProductPreview({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [index, setIndex] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const t = useTranslations('catalog');
  const common = useTranslations('common');
  const categories = useTranslations('categories');
  const image = product.images[index];
  const several = product.images.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }, []);

  function show(next: number) {
    const count = product.images.length;
    if (count === 0) return;
    setIndex((next + count) % count);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="product-preview bg-background text-ink rounded-card backdrop:bg-ink/45 m-auto flex max-h-[calc(100dvh-1.5rem)] w-[min(calc(100%-1.5rem),56rem)] flex-col overflow-hidden border-0 p-0 shadow-[0_30px_80px_-30px_rgb(92_34_67/0.7)] backdrop:backdrop-blur-[2px]"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="grid min-h-0 w-full overflow-y-auto md:h-[min(36rem,calc(100dvh-1.5rem))] md:grid-cols-2 md:overflow-hidden">
        <div className="bg-brand-purple/10 flex min-h-0 min-w-0 flex-col md:h-full">
          <div
            className="relative aspect-[5/4] max-h-[34vh] w-full sm:max-h-[40vh] md:aspect-auto md:max-h-none md:min-h-0 md:flex-1"
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              swipe.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={(event) => {
              const start = swipe.current;
              swipe.current = null;
              if (!start) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
              show(index + (dx < 0 ? 1 : -1));
            }}
          >
            {image ? (
              <Image
                key={image.src}
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 48rem) 28rem, 100vw"
                className={[
                  'preview-photo object-cover',
                  clipsPrintedMargin(image.src) ? 'scale-[1.28]' : undefined,
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            ) : null}
            {several ? (
              <>
                <PhotoStep
                  label={t('previousPhoto')}
                  className="left-3"
                  onClick={() => show(index - 1)}
                >
                  <ArrowIcon className="size-5 rotate-180" />
                </PhotoStep>
                <PhotoStep
                  label={t('nextPhoto')}
                  className="right-3"
                  onClick={() => show(index + 1)}
                >
                  <ArrowIcon className="size-5" />
                </PhotoStep>
              </>
            ) : null}
          </div>
          {several ? (
            <ul className="flex gap-2 overflow-x-auto p-3">
              {product.images.map((item, itemIndex) => (
                <li key={item.src} className="shrink-0">
                  <button
                    type="button"
                    aria-label={t('photo', { index: itemIndex + 1 })}
                    aria-current={itemIndex === index ? 'true' : undefined}
                    onClick={() => setIndex(itemIndex)}
                    className={`relative size-16 overflow-hidden rounded-xl ${
                      itemIndex === index
                        ? 'ring-brand-purple ring-2'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes="64px"
                      className={[
                        'object-cover',
                        clipsPrintedMargin(item.src)
                          ? 'scale-[1.28]'
                          : undefined,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto p-5 md:h-full md:p-8 md:pt-16">
          <p className="text-brand-green text-xs font-medium tracking-[0.18em] uppercase">
            {categories(product.category)}
          </p>
          {product.isAvailable ? null : (
            <p className="bg-brand-purple text-background rounded-pill w-fit px-3 py-1 text-sm leading-5">
              {common('soldOut')}
            </p>
          )}
          <h2
            id={titleId}
            className="font-display text-2xl leading-tight font-semibold md:text-3xl"
          >
            {product.title}
          </h2>
          <Price kopecks={product.price} className="text-xl md:text-2xl" />
          <p>{product.description}</p>
          {product.composition ? (
            <p className="text-ink/75 text-sm">
              <span className="text-ink font-medium">
                {t('compositionInline')}{' '}
              </span>
              {product.composition}
            </p>
          ) : null}
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
            <FavoriteButton productId={product.id} />
            <AddToCartButton product={product} />
            <Button href={`/catalog/${product.slug}`} variant="secondary" arrow>
              {t('more')}
            </Button>
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label={common('close')}
        className="bg-background/85 text-ink hover:text-brand-purple absolute top-3 right-3 z-20 inline-flex size-11 items-center justify-center rounded-full shadow-sm backdrop-blur-sm"
        onClick={() => dialogRef.current?.close()}
      >
        <CloseIcon />
      </button>
    </dialog>
  );
}

function PhotoStep({
  label,
  className,
  onClick,
  children,
}: {
  label: string;
  className: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`bg-background/85 text-ink hover:text-brand-purple absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full shadow-sm ${className}`}
    >
      {children}
    </button>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}
