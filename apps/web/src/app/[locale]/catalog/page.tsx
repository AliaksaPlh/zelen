import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';
import { CatalogBrowser } from '@/features/catalog/catalog-browser';
import { parseCatalogSearchParams } from '@/features/catalog/catalog-search';
import { listProducts } from '@/server/catalog/catalog.service';
import { SectionHeading } from '@/components/ui/section-heading';
import { asLocale } from '@/shared/i18n/locales';
import { riseIn } from '@/shared/lib/rise-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('catalogTitle'),
    description: t('catalogDescription'),
  };
}

// First response comes from catalog.service so the grid is in the HTML.
// Filter changes after that go through TanStack Query in CatalogBrowser.
export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = asLocale(await getLocale());
  const filters = parseCatalogSearchParams(await searchParams);
  const products = listProducts(filters, locale);

  return (
    <div className="flex flex-col gap-8">
      <div className="rise-in" style={riseIn(0)}>
        <CatalogTitle />
      </div>
      <div className="rise-in" style={riseIn(1)}>
        <CatalogBrowser initialFilters={filters} initialProducts={products} />
      </div>
    </div>
  );
}

function CatalogTitle() {
  const t = useTranslations('catalog');
  return <SectionHeading as="h1">{t('title')}</SectionHeading>;
}
