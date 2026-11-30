'use client';

import { m } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState, type MouseEvent } from 'react';
import { CartDrawer } from '@/features/cart/cart-drawer';
import { selectTotalQuantity, useCartStore } from '@/stores/cart';

export function CartLink() {
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [bumps, setBumps] = useState(0);
  const quantity = useCartStore(selectTotalQuantity);

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (useCartStore.persist.hasHydrated()) finish();
    const unsubscribe = useCartStore.persist.onFinishHydration(finish);
    void useCartStore.persist.rehydrate();
    return unsubscribe;
  }, []);

  // Rehydration also writes to the store; only bump on real additions after it.
  useEffect(
    () =>
      useCartStore.subscribe((state, previous) => {
        if (!useCartStore.persist.hasHydrated()) return;
        if (selectTotalQuantity(state) > selectTotalQuantity(previous)) {
          setBumps((count) => count + 1);
        }
      }),
    [],
  );

  const count = hydrated ? quantity : 0;

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    setOpen(true);
  }

  return (
    <>
      <Link
        href="/cart"
        data-cart-target
        aria-label={hydrated ? cartLabel(count) : 'Корзина'}
        className="pressable text-ink hover:text-brand-purple relative inline-flex size-11 items-center justify-center no-underline"
        onClick={onClick}
      >
        <CartIcon />
        <m.span
          key={bumps}
          className={`bg-brand-purple text-background rounded-pill absolute top-1 right-0 inline-flex h-4 min-w-4 items-center justify-center px-1 text-[0.65rem] leading-none ${hydrated ? '' : 'invisible'}`}
          initial={bumps > 0 ? { scale: 1.8 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        >
          {count}
        </m.span>
      </Link>
      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function cartLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? 'товар'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 'товара'
        : 'товаров';
  return `Корзина, ${count} ${word}`;
}

function CartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 7h12l-1 13H7L6 7z" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
