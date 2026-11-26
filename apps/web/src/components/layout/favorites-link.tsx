'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { HeartIcon } from '@/components/ui/heart-icon';
import {
  getFavoriteIdsSnapshot,
  getServerFavoriteIds,
  subscribeToFavorites,
} from '@/features/catalog/favorites-storage';

export function FavoritesLink() {
  const ids = useSyncExternalStore(
    subscribeToFavorites,
    getFavoriteIdsSnapshot,
    getServerFavoriteIds,
  );
  const count = ids.length;

  return (
    <Link
      href="/favorites"
      aria-label={count > 0 ? favoritesLabel(count) : 'Избранное'}
      className="pressable text-brand-purple hover:text-brand-purple relative inline-flex size-11 items-center justify-center no-underline"
    >
      <HeartIcon />
      {count > 0 ? (
        <span className="bg-brand-purple text-background rounded-pill absolute top-1 right-0 inline-flex h-4 min-w-4 items-center justify-center px-1 text-[0.65rem] leading-none">
          {count}
        </span>
      ) : null}
    </Link>
  );
}

function favoritesLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? 'товар'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 'товара'
        : 'товаров';
  return `Избранное, ${count} ${word}`;
}
