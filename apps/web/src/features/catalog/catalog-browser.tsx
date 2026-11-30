'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { m } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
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
import {
  StarIcon,
  BouquetIcon,
  GiftIcon,
  GridIcon,
  PostcardIcon,
} from '@/components/ui/line-icons';
import { ProductCard } from '@/features/catalog/product-card';
import { ProductPreview } from '@/features/catalog/product-preview';
import {
  catalogHref,
  catalogFilters,
  parseCatalogLocationSearch,
  sameCatalogFilters,
} from '@/features/catalog/catalog-search';
import { isModifiedClick } from '@/shared/lib/is-modified-click';
import { asLocale, localePath } from '@/shared/i18n/locales';
import {
  priceRangeSchema,
  productCategorySchema,
  type Product,
  type ProductCategory,
  type ProductList,
  type ProductListFilters,
} from '@/shared/schemas/product';

const categoryIcons: Record<ProductCategory, typeof BouquetIcon> = {
  mono: BouquetIcon,
  author: StarIcon,
  gift: GiftIcon,
  postcard: PostcardIcon,
};

const highlight = { type: 'spring', stiffness: 420, damping: 34 } as const;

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
  const locale = asLocale(useLocale());
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const filters = useMemo(() => parseCatalogLocationSearch(search), [search]);
  const query = useQuery({
    queryKey: productKeys.list(locale, filters),
    queryFn: () => fetchProducts(locale, filters),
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
  const t = useTranslations('catalog');
  const common = useTranslations('common');
  const categories = useTranslations('categories');
  const ranges = useTranslations('priceRanges');
  const locale = asLocale(useLocale());
  const [preview, setPreview] = useState<Product | null>(null);
  const [gridRef] = useAutoAnimate<HTMLUListElement>();
  const showEmpty = !isError && products.length === 0 && !isFetching;
  const status = isError
    ? t('error')
    : showEmpty
      ? t('empty')
      : products.length === 0
        ? t('loading')
        : t('shown', { count: products.length });
  const hrefFor = (next: ProductListFilters) =>
    localePath(locale, catalogHref(next));

  return (
    <div className="flex flex-col gap-8">
      <div className="border-brand-purple/15 rounded-card flex flex-col gap-6 border bg-white/50 p-4 sm:p-5">
        <FilterGroup legend={t('type')}>
          <div className="flex flex-wrap gap-2">
            <TypeFilter
              href={hrefFor(catalogFilters({ priceRange: filters.priceRange }))}
              pressed={filters.category === undefined}
              clientFilters={clientFilters}
              icon={<GridIcon className="size-5" />}
            >
              {t('all')}
            </TypeFilter>
            {productCategorySchema.options.map((value) => {
              const Icon = categoryIcons[value];
              return (
                <TypeFilter
                  key={value}
                  href={hrefFor(
                    catalogFilters({
                      category: value,
                      priceRange: filters.priceRange,
                    }),
                  )}
                  pressed={filters.category === value}
                  clientFilters={clientFilters}
                  icon={<Icon className="size-5" />}
                >
                  {categories(value)}
                </TypeFilter>
              );
            })}
          </div>
        </FilterGroup>
        <FilterGroup legend={t('price')} hint={t('currency')}>
          <div className="bg-brand-purple/5 flex flex-wrap gap-1.5 rounded-[1.25rem] p-1.5">
            <PriceFilter
              href={hrefFor(catalogFilters({ category: filters.category }))}
              pressed={filters.priceRange === undefined}
              clientFilters={clientFilters}
            >
              {t('all')}
            </PriceFilter>
            {priceRangeSchema.options.map((value) => (
              <PriceFilter
                key={value}
                href={hrefFor(
                  catalogFilters({
                    category: filters.category,
                    priceRange: value,
                  }),
                )}
                pressed={filters.priceRange === value}
                clientFilters={clientFilters}
              >
                {ranges(value)}
              </PriceFilter>
            ))}
          </div>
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
          {common('retry')}
        </Button>
      ) : null}
      {products.length > 0 && !isError ? (
        <ul
          ref={gridRef}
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
  hint,
  children,
}: {
  legend: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="m-0 flex w-full min-w-0 flex-col gap-3 border-0 p-0">
      <legend className="text-brand-purple p-0 font-sans text-xs font-semibold tracking-[0.2em] uppercase">
        {legend}
        {hint ? (
          <span className="text-ink/45 ml-2 font-medium tracking-normal normal-case">
            {hint}
          </span>
        ) : null}
      </legend>
      {children}
    </fieldset>
  );
}

function TypeFilter({
  href,
  pressed,
  clientFilters,
  icon,
  children,
}: {
  href: string;
  pressed: boolean;
  clientFilters: boolean;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      aria-current={pressed ? 'true' : undefined}
      onClick={selectFilter(href, pressed, clientFilters)}
      className="group/tile border-brand-purple/20 rounded-card hover:border-brand-purple/50 text-ink hover:text-ink relative isolate flex min-h-16 w-[calc(50%-0.25rem)] items-center gap-3 border bg-white/70 px-3 py-2 no-underline transition-[border-color,translate] duration-300 motion-safe:hover:-translate-y-0.5 sm:w-auto"
    >
      {pressed ? (
        <m.span
          layoutId="catalog-type"
          aria-hidden="true"
          className="bg-brand-purple/10 ring-brand-purple rounded-card absolute inset-0 -z-10 ring-2"
          transition={highlight}
        />
      ) : null}
      <span
        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-[background-color,color,rotate] duration-300 ${
          pressed
            ? 'bg-brand-purple text-background motion-safe:-rotate-8'
            : 'bg-brand-lime/50 text-brand-green'
        }`}
      >
        {icon}
      </span>
      <span className="leading-tight font-medium">{children}</span>
    </a>
  );
}

function PriceFilter({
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
      onClick={selectFilter(href, pressed, clientFilters)}
      className={`rounded-pill relative isolate inline-flex min-h-11 items-center px-4 text-sm font-medium no-underline ${
        pressed
          ? 'text-background hover:text-background'
          : 'text-ink hover:text-brand-purple hover:bg-white/80'
      }`}
    >
      {pressed ? (
        <m.span
          layoutId="catalog-price"
          aria-hidden="true"
          className="bg-brand-purple rounded-pill absolute inset-0 -z-10 shadow-[0_8px_16px_-12px_rgb(92_34_67/0.9)]"
          transition={highlight}
        />
      ) : null}
      {children}
    </a>
  );
}

function selectFilter(href: string, pressed: boolean, clientFilters: boolean) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (!clientFilters || isModifiedClick(event)) return;
    event.preventDefault();
    if (pressed) return;
    window.history.pushState(null, '', href);
  };
}
