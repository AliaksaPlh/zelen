'use client';

import { m } from 'motion/react';
import { useTranslations } from 'next-intl';
import { getImageProps } from 'next/image';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { flyToCart } from '@/features/cart/fly-to-cart';
import { addProductToCart, useCartStore } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function AddToCartButton({ product }: { product: Product }) {
  const [hydrated, setHydrated] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const inCart = useCartStore((state) =>
    state.items.some((item) => item.productId === product.id),
  );

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (useCartStore.persist.hasHydrated()) finish();
    const unsubscribe = useCartStore.persist.onFinishHydration(finish);
    void useCartStore.persist.rehydrate();
    return unsubscribe;
  }, []);

  const t = useTranslations('common');
  const added = hydrated && inCart;

  return (
    <Button
      disabled={!product.isAvailable}
      aria-pressed={added}
      onClick={(event) => {
        if (!product.isAvailable || added) return;
        addProductToCart(product);
        setJustAdded(true);
        flyToCart(event.currentTarget, thumbnailSrc(product));
      }}
    >
      <m.span
        key={added ? 'added' : 'idle'}
        className="inline-flex items-center gap-2"
        initial={justAdded ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      >
        {added ? <CheckIcon animate={justAdded} /> : null}
        {added ? t('inCart') : t('addToCart')}
      </m.span>
    </Button>
  );
}

function thumbnailSrc(product: Product) {
  const image = product.images[0];
  if (!image) return undefined;
  return getImageProps({ src: image.src, alt: '', width: 96, height: 96 }).props
    .src;
}

function CheckIcon({ animate }: { animate: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <m.path
        d="M5 12.5l4.5 4.5L19 7.5"
        initial={animate ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
      />
    </svg>
  );
}
