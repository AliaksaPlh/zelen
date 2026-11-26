'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import {
  getFavoriteIdsSnapshot,
  getServerFavoriteIds,
  subscribeToFavorites,
  writeFavoriteIds,
} from '@/features/catalog/favorites-storage';

export function FavoritesList() {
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
      <div className="mt-4 flex flex-col items-start gap-6">
        <p>В избранном пока пусто.</p>
        <Button href="/catalog">Смотреть букеты</Button>
      </div>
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
      <div className="mt-4 flex flex-col items-start gap-6">
        <p>В избранном пока пусто.</p>
        <Button href="/catalog">Смотреть букеты</Button>
        <ClearFavoritesButton />
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col items-start gap-6">
      <ul className="flex w-full flex-col gap-4">
        {products.map((product) => {
          const image = product.images[0];
          return (
            <li key={product.id}>
              <Link
                href={`/catalog/${product.slug}`}
                className="hover:text-brand-green flex items-center gap-4 no-underline"
              >
                <div className="bg-brand-purple/10 rounded-card relative size-20 shrink-0 overflow-hidden">
                  {image ? (
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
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
            </li>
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
