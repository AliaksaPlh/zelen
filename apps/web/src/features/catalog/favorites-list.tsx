'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useQuery } from '@tanstack/react-query';
import { m } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Price } from '@/components/ui/price';
import {
  getFavoriteIdsSnapshot,
  getServerFavoriteIds,
  subscribeToFavorites,
  writeFavoriteIds,
} from '@/features/catalog/favorites-storage';
import { FavoriteButton } from '@/features/catalog/favorite-button';

export function FavoritesList() {
  const [listRef] = useAutoAnimate<HTMLUListElement>();
  const ids = useSyncExternalStore(
    subscribeToFavorites,
    getFavoriteIdsSnapshot,
    getServerFavoriteIds,
  );
  const ready = ids !== getServerFavoriteIds();
  const query = useQuery({
    queryKey: productKeys.list(),
    queryFn: () => fetchProducts(),
    enabled: ready && ids.length > 0,
  });

  if (!ready) return null;

  if (ids.length === 0) {
    return (
      <EmptyState message="В избранном пока пусто.">
        <Button href="/catalog" arrow>
          Смотреть букеты
        </Button>
      </EmptyState>
    );
  }

  if (query.isError) {
    return (
      <div className="mt-4 flex flex-col items-start gap-6">
        <p>Не удалось открыть избранное.</p>
        <Button variant="secondary" onClick={() => void query.refetch()}>
          Повторить
        </Button>
        <ClearFavoritesButton />
      </div>
    );
  }

  if (query.isPending || !query.data) {
    return (
      <div className="mt-4 flex flex-col items-start gap-6">
        <p>Загружаем избранное.</p>
      </div>
    );
  }

  const byId = new Map(query.data.map((product) => [product.id, product]));
  const products = ids.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });

  if (products.length === 0) {
    return (
      <EmptyState message="В избранном пока пусто.">
        <Button href="/catalog" arrow>
          Смотреть букеты
        </Button>
        <ClearFavoritesButton />
      </EmptyState>
    );
  }

  return (
    <div className="mt-6 flex flex-col items-start gap-6">
      <ul ref={listRef} className="flex w-full flex-col gap-4">
        {products.map((product, index) => {
          const image = product.images[0];
          return (
            <m.li
              key={product.id}
              className="flex items-center gap-2"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.4,
                ease: 'easeOut',
                delay: index * 0.06,
              }}
            >
              <Link
                href={`/catalog/${product.slug}`}
                className="group hover:text-brand-green flex min-w-0 flex-1 items-center gap-4 no-underline"
              >
                <div className="bg-brand-purple/10 rounded-card relative size-20 shrink-0 overflow-hidden">
                  {image ? (
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-110"
                    />
                  ) : null}
                </div>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-display text-lg leading-tight font-semibold">
                    {product.title}
                  </span>
                  <Price kopecks={product.price} />
                </span>
              </Link>
              <FavoriteButton productId={product.id} />
            </m.li>
          );
        })}
      </ul>
      <ClearFavoritesButton />
    </div>
  );
}

function ClearFavoritesButton() {
  return (
    <button
      type="button"
      onClick={() => writeFavoriteIds([])}
      className="text-ink/55 hover:text-brand-purple decoration-ink/30 self-center text-sm underline underline-offset-4"
    >
      Очистить
    </button>
  );
}
