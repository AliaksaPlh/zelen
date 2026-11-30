import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionHeading } from '@/components/ui/section-heading';
import { ProductGridReveal } from '@/features/catalog/product-grid-reveal';
import { HomeHero } from '@/features/home/home-hero';
import { listProducts } from '@/server/catalog/catalog.service';

export const metadata: Metadata = {
  title: { absolute: 'Цветы и подарки — zéleń' },
  description:
    'zéleń — цветы и подарки в Минске. Доставка по городу и самовывоз в Зелёном Лугу.',
};

const featuredCount = 6;

export default function Home() {
  const bouquets = listProducts()
    .filter(
      (product) =>
        product.isAvailable &&
        (product.category === 'mono' || product.category === 'author'),
    )
    .slice(0, featuredCount);

  return (
    <div className="gap-section flex flex-col">
      <HomeHero />
      {bouquets.length > 0 ? (
        <section
          aria-labelledby="featured-title"
          className="flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <SectionHeading id="featured-title">Букеты сейчас</SectionHeading>
            <Link href="/catalog">Весь каталог</Link>
          </div>
          <ProductGridReveal products={bouquets} />
        </section>
      ) : null}
    </div>
  );
}
