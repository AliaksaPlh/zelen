'use client';

import { useSyncExternalStore } from 'react';
import { HeartIcon } from '@/components/ui/heart-icon';
import {
  readFavoriteIds,
  subscribeToFavorites,
  writeFavoriteIds,
} from '@/features/catalog/favorites-storage';

export function FavoriteButton({ productId }: { productId: string }) {
  const saved = useSyncExternalStore(
    subscribeToFavorites,
    () => readFavoriteIds().includes(productId),
    () => false,
  );

  function toggle() {
    try {
      const ids = readFavoriteIds();
      const next = ids.includes(productId)
        ? ids.filter((id) => id !== productId)
        : [...ids, productId];
      writeFavoriteIds(next);
    } catch {
      // Storage can be blocked. Leave the heart as it was.
    }
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Убрать из избранного' : 'Добавить в избранное'}
      onClick={toggle}
      className="text-brand-purple hover:text-brand-purple inline-flex size-11 items-center justify-center"
    >
      <HeartIcon filled={saved} />
    </button>
  );
}
