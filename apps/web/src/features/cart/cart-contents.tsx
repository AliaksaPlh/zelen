'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { AnimatedPrice } from '@/components/ui/animated-price';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoIcon } from '@/components/ui/line-icons';
import {
  CartLine,
  QuietClearButton,
  withCatalogTitle,
} from '@/features/cart/cart-line';
import { CartTotalNote } from '@/features/cart/cart-total-note';
import { asLocale } from '@/shared/i18n/locales';
import { selectTotalAmount, useCartStore, type CartItem } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function CartContents() {
  const [hydrated, setHydrated] = useState(false);
  const [listRef] = useAutoAnimate<HTMLUListElement>();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clear = useCartStore((state) => state.clear);
  const t = useTranslations('cart');
  const common = useTranslations('common');
  const locale = asLocale(useLocale());
  const total = useCartStore(selectTotalAmount);
  const catalog = useQuery({
    queryKey: productKeys.list(locale),
    queryFn: () => fetchProducts(locale),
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
      <EmptyState message={t('empty')}>
        <Button href="/catalog" arrow>
          {common('browse')}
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
            item={withCatalogTitle(item, catalog.data)}
            index={index}
            unavailable={unavailable.has(item.productId)}
            onDecrease={() => setQuantity(item.productId, item.quantity - 1)}
            onIncrease={() => setQuantity(item.productId, item.quantity + 1)}
            onRemove={() => removeItem(item.productId)}
          />
        ))}
      </ul>
      <aside className="border-brand-purple/15 rounded-card flex flex-col gap-5 border bg-white/60 p-5 shadow-[0_24px_48px_-36px_rgb(92_34_67/0.7)] lg:sticky lg:top-24">
        <h2 className="font-display text-2xl font-semibold">{t('yours')}</h2>
        <div className="border-brand-purple/30 flex items-baseline justify-between gap-3 border-t border-dashed pt-4">
          <span className="text-lg">{common('total')}</span>
          <AnimatedPrice
            kopecks={total}
            className="font-display text-brand-purple text-2xl"
          />
        </div>
        <CartTotalNote />
        <CartNotice catalog={catalog} unavailable={unavailable.size > 0} />
        <Button href="/checkout" disabled={checkoutBlocked} arrow>
          {t('checkout')}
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
  const t = useTranslations('cart');
  const common = useTranslations('common');

  if (catalog.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p>{t('stockError')}</p>
        <Button variant="secondary" onClick={() => void catalog.refetch()}>
          {common('retry')}
        </Button>
      </div>
    );
  }

  if (catalog.isPending) return <p>{t('stockPending')}</p>;

  if (!unavailable) return null;

  return (
    <p className="bg-brand-purple/10 rounded-card flex items-start gap-2 p-3 text-sm">
      <InfoIcon className="text-brand-purple mt-0.5 size-5 shrink-0" />
      {t('stockBlocked')}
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
