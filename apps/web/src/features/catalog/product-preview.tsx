'use client';

import Image from 'next/image';
import { useEffect, useId, useRef } from 'react';
import { AddToCartButton } from '@/features/cart/add-to-cart-button';
import { FavoriteButton } from '@/features/catalog/favorite-button';
import { Button } from '@/components/ui/button';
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
  const severalPhotos = product.images.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="bg-background text-ink rounded-card backdrop:bg-ink/40 m-auto max-h-[calc(100dvh-2rem)] w-max max-w-[calc(100%-2rem)] overflow-hidden border-0 p-0 md:max-h-[calc(100dvh-4rem)]"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col md:max-h-[calc(100dvh-4rem)]">
        <div className="flex justify-end px-3 pt-3">
          <button
            type="button"
            aria-label="Закрыть"
            className="text-ink hover:text-brand-purple inline-flex size-11 items-center justify-center"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>
        </div>
        <div className="flex w-[min(calc(52vh*0.8+2.5rem),calc(100vw-2rem))] flex-col gap-4 px-5 pb-5">
          {product.images.length > 0 ? (
            <ul
              className={
                severalPhotos
                  ? 'mx-auto flex max-h-[min(52vh,calc((100vw-4.5rem)*1.25))] w-max flex-col gap-3 overflow-y-auto'
                  : 'mx-auto flex w-max flex-col'
              }
            >
              {product.images.map((image) => (
                <li key={image.src}>
                  <div className="bg-brand-purple/10 rounded-card relative aspect-[4/5] w-[min(calc(52vh*0.8),calc(100vw-4.5rem))] overflow-hidden">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(min-width: 48rem) 420px, 90vw"
                      className="object-cover"
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <h2
            id={titleId}
            className="font-display text-2xl leading-tight font-semibold md:text-3xl"
          >
            {product.title}
          </h2>
          <Price kopecks={product.price} className="text-xl md:text-2xl" />
          <div className="flex flex-wrap items-center gap-3">
            <FavoriteButton productId={product.id} />
            <AddToCartButton product={product} />
            <Button href={`/catalog/${product.slug}`} variant="secondary">
              Подробнее
            </Button>
          </div>
        </div>
      </div>
    </dialog>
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
