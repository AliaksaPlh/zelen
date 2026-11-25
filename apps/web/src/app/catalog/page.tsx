import type { Metadata } from 'next';
import { CatalogBrowser } from '@/features/catalog/catalog-browser';
import { parseCatalogSearchParams } from '@/features/catalog/catalog-search';
import { listProducts } from '@/server/catalog/catalog.service';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Каталог',
  description:
    'Букеты, подарки и открытки zéleń. Цены в белорусских рублях, доставка по Минску.',
};

// First response comes from catalog.service so the grid is in the HTML.
// Filter changes after that go through TanStack Query in CatalogBrowser.
export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseCatalogSearchParams(await searchParams);
  const products = listProducts(filters);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <SectionHeading as="h1">Каталог</SectionHeading>
        <p className="mt-4 max-w-2xl">
          Букеты, подарки и открытки. Отберите по типу и цене — то, чего сейчас
          нет в наличии, остаётся в списке.
        </p>
      </div>
      <CatalogBrowser initialFilters={filters} initialProducts={products} />
    </div>
  );
}
