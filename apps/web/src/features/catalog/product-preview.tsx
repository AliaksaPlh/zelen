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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="bg-background text-ink rounded-card backdrop:bg-ink/40 m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-hidden border-0 p-0"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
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
        <div className="flex flex-col gap-4 px-5 pb-5">
          {product.images.length > 0 ? (
            <ul className="flex max-h-[46vh] flex-col gap-3 overflow-y-auto">
              {product.images.map((image) => (
                <li key={image.src}>
                  <div className="bg-brand-purple/10 rounded-card relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(min-width: 32rem) 32rem, 100vw"
                      className="object-cover"
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <h2
            id={titleId}
            className="font-display text-2xl leading-tight font-semibold"
          >
            {product.title}
          </h2>
          <Price kopecks={product.price} className="text-xl" />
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
