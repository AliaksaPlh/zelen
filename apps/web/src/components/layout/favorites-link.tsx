'use client';

import { m } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { HeartIcon } from '@/components/ui/heart-icon';
import {
  getFavoriteIdsSnapshot,
  getServerFavoriteIds,
  readFavoriteIds,
  subscribeToFavorites,
} from '@/features/catalog/favorites-storage';

export function FavoritesLink() {
  const [pops, setPops] = useState(0);
  const ids = useSyncExternalStore(
    subscribeToFavorites,
    getFavoriteIdsSnapshot,
    getServerFavoriteIds,
  );
  const count = ids.length;

  useEffect(() => {
    let previous = readFavoriteIds().length;
    return subscribeToFavorites(() => {
      const next = readFavoriteIds().length;
      if (next > previous) setPops((value) => value + 1);
      previous = next;
    });
  }, []);

  return (
    <Link
      href="/favorites"
      aria-label={count > 0 ? favoritesLabel(count) : 'Избранное'}
      className="pressable text-brand-purple hover:text-brand-purple relative inline-flex size-11 items-center justify-center no-underline"
    >
      <m.span
        key={pops}
        className="inline-flex"
        initial={pops > 0 ? { scale: 0.6 } : false}
        animate={{ scale: [null, 1.25, 1] }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <HeartIcon filled={count > 0} />
      </m.span>
      {count > 0 ? (
        <m.span
          key={`badge-${pops}`}
          className="bg-brand-purple text-background rounded-pill absolute top-1 right-0 inline-flex h-4 min-w-4 items-center justify-center px-1 text-[0.65rem] leading-none"
          initial={pops > 0 ? { scale: 1.8 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        >
          {count}
        </m.span>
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
