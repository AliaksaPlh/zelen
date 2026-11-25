'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { selectTotalQuantity, useCartStore } from '@/stores/cart';

export function CartLink() {
  const [hydrated, setHydrated] = useState(false);
  const quantity = useCartStore(selectTotalQuantity);

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (useCartStore.persist.hasHydrated()) finish();
    const unsubscribe = useCartStore.persist.onFinishHydration(finish);
    void useCartStore.persist.rehydrate();
    return unsubscribe;
  }, []);

  const count = hydrated ? quantity : 0;

  return (
    <Link
      href="/cart"
      aria-label={cartLabel(count)}
      className="text-ink hover:text-brand-purple relative inline-flex size-11 items-center justify-center no-underline"
    >
      <CartIcon />
      <span className="bg-brand-purple text-background rounded-pill absolute top-1 right-0 inline-flex h-4 min-w-4 items-center justify-center px-1 text-[0.65rem] leading-none">
        {count}
      </span>
    </Link>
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
