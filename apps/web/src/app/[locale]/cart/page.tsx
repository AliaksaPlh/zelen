import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CartContents } from '@/features/cart/cart-contents';
import { SectionHeading } from '@/components/ui/section-heading';
import { riseIn } from '@/shared/lib/rise-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('cartTitle'),
    description: t('cartDescription'),
  };
}

export default async function CartPage() {
  const t = await getTranslations('cart');

  return (
    <div className="flex flex-col gap-8">
      <div className="rise-in max-w-xl" style={riseIn(0)}>
        <SectionHeading as="h1">{t('title')}</SectionHeading>
        <p className="mt-3">{t('lead')}</p>
      </div>
      <CartContents />
    </div>
  );
}
