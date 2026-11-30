'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { AnimatedPrice } from '@/components/ui/animated-price';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoIcon } from '@/components/ui/line-icons';
import { CartLine, QuietClearButton } from '@/features/cart/cart-line';
import { CartTotalNote } from '@/features/cart/cart-total-note';
import { selectTotalAmount, useCartStore, type CartItem } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function CartContents() {
  const [hydrated, setHydrated] = useState(false);
  const [listRef] = useAutoAnimate<HTMLUListElement>();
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
      <EmptyState message="В корзине пока пусто.">
        <Button href="/catalog" arrow>
          Смотреть букеты
        </Button>
      </EmptyState>
    );
  }

  const unavailable = unavailableIds(items, catalog.data);
  const checkoutBlocked =
    catalog.isPending || catalog.isError || unavailable.size > 0;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ul
        ref={listRef}
        className="border-brand-purple/15 rounded-card border bg-white/50 px-5 sm:px-6"
      >
        {items.map((item, index) => (
          <CartLine
            key={item.productId}
            item={item}
            index={index}
            unavailable={unavailable.has(item.productId)}
            onDecrease={() => setQuantity(item.productId, item.quantity - 1)}
            onIncrease={() => setQuantity(item.productId, item.quantity + 1)}
            onRemove={() => removeItem(item.productId)}
          />
        ))}
      </ul>
      <aside className="border-brand-purple/15 rounded-card flex flex-col gap-5 border bg-white/60 p-5 shadow-[0_24px_48px_-36px_rgb(92_34_67/0.7)] lg:sticky lg:top-24">
        <h2 className="font-display text-2xl font-semibold">Ваш заказ</h2>
        <div className="border-brand-purple/30 flex items-baseline justify-between gap-3 border-t border-dashed pt-4">
          <span className="text-lg">Итого</span>
          <AnimatedPrice
            kopecks={total}
            className="font-display text-brand-purple text-2xl"
          />
        </div>
        <CartTotalNote />
        <CartNotice catalog={catalog} unavailable={unavailable.size > 0} />
        <Button href="/checkout" disabled={checkoutBlocked} arrow>
          Оформить заказ
        </Button>
        <QuietClearButton onClick={clear} />
      </aside>
    </div>
  );
}

function CartNotice({
  catalog,
  unavailable,
}: {
  catalog: { isError: boolean; isPending: boolean; refetch: () => unknown };
  unavailable: boolean;
}) {
  if (catalog.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p>Не удалось проверить наличие.</p>
        <Button variant="secondary" onClick={() => void catalog.refetch()}>
          Повторить
        </Button>
      </div>
    );
  }

  if (catalog.isPending) return <p>Проверяем наличие.</p>;

  if (!unavailable) return null;

  return (
    <p className="bg-brand-purple/10 rounded-card flex items-start gap-2 p-3 text-sm">
      <InfoIcon className="text-brand-purple mt-0.5 size-5 shrink-0" />В корзине
      есть товар, которого сейчас нет в наличии. Уберите его, чтобы оформить
      заказ.
    </p>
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
