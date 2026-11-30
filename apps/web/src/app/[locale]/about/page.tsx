import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { shop } from '@/shared/config/shop';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('aboutTitle'),
    description: t('aboutDescription'),
  };
}

export default async function AboutPage() {
  const t = await getTranslations('about');
  const place = await getTranslations('shop');

  return (
    <Container size="narrow" className="flex flex-col gap-4">
      <SectionHeading as="h1">{t('title')}</SectionHeading>
      <p>{t('body', { district: place('districtIn') })}</p>
      <p>{t('place', { address: place('address'), hours: shop.hours })}</p>
    </Container>
  );
}
