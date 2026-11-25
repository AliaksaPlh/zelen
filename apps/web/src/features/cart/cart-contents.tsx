'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { selectTotalAmount, useCartStore } from '@/stores/cart';

export function CartContents() {
  const [hydrated, setHydrated] = useState(false);
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const total = useCartStore(selectTotalAmount);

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
        <p>Пока пусто.</p>
        <Button href="/catalog">Смотреть букеты</Button>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li
            key={item.productId}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-display text-lg leading-tight font-semibold">
                {item.title}
              </p>
              <p>
                {item.quantity} × <Price kopecks={item.price} />
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => removeItem(item.productId)}
            >
              Удалить
            </Button>
          </li>
        ))}
      </ul>
      <p className="text-xl">
        Итого <Price kopecks={total} />
      </p>
    </div>
  );
}
