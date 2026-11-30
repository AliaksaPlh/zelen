'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { CartLine, QuietClearButton } from '@/features/cart/cart-line';
import { CartTotalNote } from '@/features/cart/cart-total-note';
import { selectTotalAmount, useCartStore, type CartItem } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function CartContents() {
  const [hydrated, setHydrated] = useState(false);
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clear = useCartStore((state) => state.clear);
  const total = useCartStore(selectTotalAmount);
  const catalog = useQuery({
    queryKey: productKeys.list(),
    queryFn: () => fetchProducts(),
    enabled: hydrated && items.length > 0,
  });

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (useCartStore.persist.hasHydrated()) finish();
    const unsubscribe = useCartStore.persist.onFinishHydration(finish);
    void useCartStore.persist.rehydrate();
    return unsubscribe;
  }, []);

  if (!hydrated) return null;

  if (items.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-start gap-6">
        <p>В корзине пока пусто.</p>
        <Button href="/catalog">Смотреть букеты</Button>
      </div>
    );
  }

  const unavailable = unavailableIds(items, catalog.data);
  const checkoutBlocked =
    catalog.isPending || catalog.isError || unavailable.size > 0;

  return (
    <div className="mt-6 flex flex-col gap-6">
      <ul className="flex flex-col gap-6">
        {items.map((item) => (
          <CartLine
            key={item.productId}
            item={item}
            unavailable={unavailable.has(item.productId)}
            onDecrease={() => setQuantity(item.productId, item.quantity - 1)}
            onIncrease={() => setQuantity(item.productId, item.quantity + 1)}
            onRemove={() => removeItem(item.productId)}
          />
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <p className="text-xl">
          Итого <Price kopecks={total} />
        </p>
        <CartTotalNote />
      </div>
      {catalog.isError ? (
        <div className="flex flex-col items-start gap-3">
          <p>Не удалось проверить наличие.</p>
          <Button variant="secondary" onClick={() => void catalog.refetch()}>
            Повторить
          </Button>
        </div>
      ) : catalog.isPending ? (
        <p>Проверяем наличие.</p>
      ) : unavailable.size > 0 ? (
        <p>
          В корзине есть товар, которого сейчас нет в наличии. Уберите его,
          чтобы оформить заказ.
        </p>
      ) : null}
      <Button href="/checkout" disabled={checkoutBlocked}>
        Оформить заказ
      </Button>
      <QuietClearButton onClick={clear} />
    </div>
  );
}

function unavailableIds(items: CartItem[], products: Product[] | undefined) {
  const blocked = new Set<string>();
  if (!products) return blocked;
  const byId = new Map(products.map((product) => [product.id, product]));
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product || !product.isAvailable) blocked.add(item.productId);
  }
  return blocked;
}
