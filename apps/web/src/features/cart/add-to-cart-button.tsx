'use client';

import { Button } from '@/components/ui/button';
import { addProductToCart } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function AddToCartButton({ product }: { product: Product }) {
  return (
    <Button
      disabled={!product.isAvailable}
      onClick={() => addProductToCart(product)}
    >
      В корзину
    </Button>
  );
}
