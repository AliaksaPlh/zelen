'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { AnimatedPrice } from '@/components/ui/animated-price';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import {
  CartLine,
  QuietClearButton,
  withCatalogTitle,
} from '@/features/cart/cart-line';
import { CartTotalNote } from '@/features/cart/cart-total-note';
import { asLocale } from '@/shared/i18n/locales';
import { selectTotalAmount, useCartStore, type CartItem } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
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
    enabled: open && hydrated && items.length > 0,
  });

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (useCartStore.persist.hasHydrated()) finish();
    const unsubscribe = useCartStore.persist.onFinishHydration(finish);
    void useCartStore.persist.rehydrate();
    return unsubscribe;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (dialog.open) dialog.close();
  }, [open]);

  const unavailable = unavailableIds(items, catalog.data);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="cart-drawer backdrop:bg-ink/40"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close();
          return;
        }
        if ((event.target as HTMLElement).closest('a')) {
          event.currentTarget.close();
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-3">
          <h2 id={titleId} className="font-display text-2xl font-semibold">
            {t('title')}
          </h2>
          <button
            type="button"
            aria-label={common('close')}
            className="text-ink hover:text-brand-purple inline-flex size-11 items-center justify-center"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>
        </div>
        {!hydrated ? null : items.length === 0 ? (
          <div className="px-5 pb-6">
            <EmptyState message={t('empty')}>
              <Button href="/catalog" arrow>
                {common('browse')}
              </Button>
            </EmptyState>
          </div>
        ) : (
          <>
            <ul
              ref={listRef}
              className="flex flex-1 flex-col overflow-y-auto px-5"
            >
              {items.map((item, index) => (
                <CartLine
                  key={item.productId}
                  item={withCatalogTitle(item, catalog.data)}
                  index={index}
                  unavailable={unavailable.has(item.productId)}
                  onDecrease={() =>
                    setQuantity(item.productId, item.quantity - 1)
                  }
                  onIncrease={() =>
                    setQuantity(item.productId, item.quantity + 1)
                  }
                  onRemove={() => removeItem(item.productId)}
                />
              ))}
            </ul>
            <div className="border-brand-purple/15 flex flex-col gap-4 border-t px-5 py-4">
              <div className="flex flex-col gap-2">
                <p className="text-xl">
                  {common('total')} <AnimatedPrice kopecks={total} />
                </p>
                <CartTotalNote />
              </div>
              <Button href="/cart" arrow>
                {t('toCart')}
              </Button>
              <QuietClearButton onClick={clear} />
            </div>
          </>
        )}
      </div>
    </dialog>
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
