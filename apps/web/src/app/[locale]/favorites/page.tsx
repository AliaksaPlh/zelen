import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FavoritesList } from '@/features/catalog/favorites-list';
import { SectionHeading } from '@/components/ui/section-heading';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('favoritesTitle'),
    description: t('favoritesDescription'),
  };
}

export default async function FavoritesPage() {
  const t = await getTranslations('favorites');

  return (
    <div>
      <SectionHeading as="h1">{t('title')}</SectionHeading>
      <FavoritesList />
    </div>
  );
}
