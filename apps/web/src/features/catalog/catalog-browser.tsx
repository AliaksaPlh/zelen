'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import {
  Suspense,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchProducts, productKeys } from '@/api/products';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { ProductPreview } from '@/features/catalog/product-preview';
import {
  catalogHref,
  catalogFilters,
  parseCatalogLocationSearch,
  sameCatalogFilters,
} from '@/features/catalog/catalog-search';
import {
  categoryFilters,
  priceRangeFilters,
} from '@/shared/schemas/catalog-filters';
import type {
  Product,
  ProductList,
  ProductListFilters,
} from '@/shared/schemas/product';

// The page passes the server list. This module refines it in the browser:
// chips update the URL without a navigation, and TanStack Query refetches.

type CatalogBrowserProps = {
  initialFilters: ProductListFilters;
  initialProducts: ProductList;
};

export function CatalogBrowser({
  initialFilters,
  initialProducts,
}: CatalogBrowserProps) {
  return (
    <Suspense
      fallback={
        <CatalogView
          filters={initialFilters}
          products={initialProducts}
          isFetching={false}
          isError={false}
          clientFilters={false}
        />
      }
    >
      <CatalogWithQuery
        initialFilters={initialFilters}
        initialProducts={initialProducts}
      />
    </Suspense>
  );
}

function CatalogWithQuery({
  initialFilters,
  initialProducts,
}: CatalogBrowserProps) {
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const filters = useMemo(() => parseCatalogLocationSearch(search), [search]);
  const query = useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => fetchProducts(filters),
    initialData: sameCatalogFilters(filters, initialFilters)
      ? initialProducts
      : undefined,
    placeholderData: keepPreviousData,
  });
  const products =
    query.data ??
    (sameCatalogFilters(filters, initialFilters) ? initialProducts : []);

  return (
    <CatalogView
      filters={filters}
      products={products}
      isFetching={query.isFetching}
      isError={query.isError}
      clientFilters
      onRetry={() => {
        void query.refetch();
      }}
    />
  );
}

type CatalogViewProps = {
  filters: ProductListFilters;
  products: ProductList;
  isFetching: boolean;
  isError: boolean;
  clientFilters: boolean;
  onRetry?: () => void;
};

function CatalogView({
  filters,
  products,
  isFetching,
  isError,
  clientFilters,
  onRetry,
}: CatalogViewProps) {
  const [preview, setPreview] = useState<Product | null>(null);
  const showEmpty = !isError && products.length === 0 && !isFetching;
  const status = isError
    ? 'Не удалось обновить каталог.'
    : showEmpty
      ? 'Пока нет букетов в этом диапазоне.'
      : products.length === 0
        ? 'Обновляем каталог.'
        : `Показано товаров: ${products.length}.`;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6">
        <FilterGroup legend="Тип">
          <FilterChip
            href={catalogHref(
              catalogFilters({ priceRange: filters.priceRange }),
            )}
            pressed={filters.category === undefined}
            clientFilters={clientFilters}
          >
            Все
          </FilterChip>
          {categoryFilters.map((filter) => (
            <FilterChip
              key={filter.value}
              href={catalogHref(
                catalogFilters({
                  category: filter.value,
                  priceRange: filters.priceRange,
                }),
              )}
              pressed={filters.category === filter.value}
              clientFilters={clientFilters}
            >
              {filter.label}
            </FilterChip>
          ))}
        </FilterGroup>
        <FilterGroup legend="Цена">
          <FilterChip
            href={catalogHref(catalogFilters({ category: filters.category }))}
            pressed={filters.priceRange === undefined}
            clientFilters={clientFilters}
          >
            Все
          </FilterChip>
          {priceRangeFilters.map((filter) => (
            <FilterChip
              key={filter.value}
              href={catalogHref(
                catalogFilters({
                  category: filters.category,
                  priceRange: filter.value,
                }),
              )}
              pressed={filters.priceRange === filter.value}
              clientFilters={clientFilters}
            >
              {filter.label} Br
            </FilterChip>
          ))}
        </FilterGroup>
      </div>

      <p
        aria-live="polite"
        className={showEmpty || isError ? undefined : 'sr-only'}
      >
        {status}
      </p>
      {isError && onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Повторить
        </Button>
      ) : null}
      {products.length > 0 && !isError ? (
        <ul
          aria-busy={isFetching}
          className={[
            'grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3',
            isFetching ? 'opacity-60' : undefined,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {products.map((product, index) => (
            <li key={product.id} className="min-w-0">
              <ProductCard
                product={product}
                priority={index < 2}
                onPreview={clientFilters ? setPreview : undefined}
              />
            </li>
          ))}
        </ul>
      ) : null}
      {preview ? (
        <ProductPreview
          key={preview.id}
          product={preview}
          onClose={() => setPreview(null)}
        />
      ) : null}
    </div>
  );
}

function FilterGroup({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="m-0 flex w-full min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="p-0 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function FilterChip({
  href,
  pressed,
  clientFilters,
  children,
}: {
  href: string;
  pressed: boolean;
  clientFilters: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      aria-current={pressed ? 'true' : undefined}
      onClick={(event) => {
        if (!clientFilters || isModifiedClick(event)) return;
        event.preventDefault();
        if (pressed) return;
        window.history.pushState(null, '', href);
      }}
      className={[
        'pressable rounded-pill inline-flex min-h-11 items-center border px-4 text-sm font-medium no-underline',
        pressed
          ? 'border-brand-purple bg-brand-purple text-background hover:text-background'
          : 'border-brand-purple/40 text-ink hover:border-brand-purple hover:text-brand-purple',
      ].join(' ')}
    >
      {children}
    </a>
  );
}

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.button !== 0
  );
}

function ProductCard({
  product,
  priority,
  onPreview,
}: {
  product: Product;
  priority: boolean;
  onPreview?: (product: Product) => void;
}) {
  const image = product.images[0];

  return (
    <article>
      <Link
        href={`/catalog/${product.slug}`}
        onClick={(event) => {
          if (!onPreview || isModifiedClick(event)) return;
          event.preventDefault();
          onPreview(product);
        }}
        className={[
          'hover:text-brand-green flex flex-col gap-3 no-underline',
          product.isAvailable ? 'text-ink' : 'text-ink/70',
        ].join(' ')}
      >
        <div className="bg-brand-purple/10 rounded-card relative aspect-square overflow-hidden">
          {image ? (
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 300px, 50vw"
              className={
                product.isAvailable ? 'object-cover' : 'object-cover grayscale'
              }
            />
          ) : null}
          {product.isAvailable ? null : (
            <span className="bg-brand-purple text-background rounded-pill absolute top-3 left-3 px-3 py-1 text-sm leading-5">
              Нет в наличии
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg leading-tight font-semibold">
            {product.title}
          </h2>
          <Price kopecks={product.price} />
        </div>
      </Link>
    </article>
  );
}
