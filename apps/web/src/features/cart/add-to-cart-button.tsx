'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { addProductToCart, useCartStore } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function AddToCartButton({ product }: { product: Product }) {
  const [hydrated, setHydrated] = useState(false);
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

  const added = hydrated && inCart;

  return (
    <Button
      disabled={!product.isAvailable}
      aria-pressed={added}
      onClick={() => {
        if (!product.isAvailable || added) return;
        addProductToCart(product);
      }}
    >
      {added ? 'В корзине' : 'В корзину'}
    </Button>
  );
}
