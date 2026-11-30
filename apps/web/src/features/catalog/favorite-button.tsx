'use client';

import { m } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';
import { HeartIcon } from '@/components/ui/heart-icon';
import {
  readFavoriteIds,
  subscribeToFavorites,
  writeFavoriteIds,
} from '@/features/catalog/favorites-storage';

export function FavoriteButton({ productId }: { productId: string }) {
  const [pops, setPops] = useState(0);
  const t = useTranslations('catalog');
  const saved = useSyncExternalStore(
    subscribeToFavorites,
    () => readFavoriteIds().includes(productId),
    () => false,
  );

  function toggle() {
    try {
      const ids = readFavoriteIds();
      const adding = !ids.includes(productId);
      const next = adding
        ? [...ids, productId]
        : ids.filter((id) => id !== productId);
      writeFavoriteIds(next);
      if (adding) setPops((count) => count + 1);
    } catch {
      // Storage can be blocked. Leave the heart as it was.
    }
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t('unsave') : t('save')}
      onClick={toggle}
      className="text-brand-purple hover:text-brand-purple relative inline-flex size-11 items-center justify-center"
    >
      {pops > 0 ? (
        <m.span
          key={`ring-${pops}`}
          aria-hidden="true"
          className="border-brand-purple rounded-pill pointer-events-none absolute inset-1.5 border-2"
          initial={{ scale: 0.5, opacity: 0.8 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      ) : null}
      <m.span
        key={pops}
        className="inline-flex"
        initial={pops > 0 ? { scale: 0.5 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 12 }}
      >
        <HeartIcon filled={saved} />
      </m.span>
    </button>
  );
}
