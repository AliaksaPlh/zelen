import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';
import { SectionHeading } from '@/components/ui/section-heading';
import { ProductGridReveal } from '@/features/catalog/product-grid-reveal';
import { HomeHero } from '@/features/home/home-hero';
import { Link } from '@/i18n/navigation';
import { listProducts } from '@/server/catalog/catalog.service';
import { asLocale } from '@/shared/i18n/locales';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: { absolute: t('homeTitle') },
    description: t('homeDescription'),
  };
}

const featuredCount = 6;

export default async function Home() {
  const locale = asLocale(await getLocale());
  const bouquets = listProducts(undefined, locale)
    .filter(
      (product) =>
        product.isAvailable &&
        (product.category === 'mono' || product.category === 'author'),
    )
    .slice(0, featuredCount);

  return (
    <div className="gap-section flex flex-col">
      <HomeHero />
      {bouquets.length > 0 ? <Featured bouquets={bouquets} /> : null}
    </div>
  );
}

function Featured({ bouquets }: { bouquets: ReturnType<typeof listProducts> }) {
  const t = useTranslations('home');

  return (
    <section aria-labelledby="featured-title" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <SectionHeading id="featured-title">{t('featured')}</SectionHeading>
        <Link href="/catalog">{t('allCatalog')}</Link>
      </div>
      <ProductGridReveal products={bouquets} />
    </section>
  );
}
