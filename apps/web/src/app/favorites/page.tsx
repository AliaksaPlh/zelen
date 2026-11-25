import type { Metadata } from 'next';
import { FavoritesList } from '@/features/catalog/favorites-list';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Избранное',
  description: 'Букеты и подарки, которые вы сохранили в zéleń.',
};

export default function FavoritesPage() {
  return (
    <div>
      <SectionHeading as="h1">Избранное</SectionHeading>
      <FavoritesList />
    </div>
  );
}
