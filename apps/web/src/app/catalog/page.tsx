import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Каталог',
  description: 'Букеты, подарки и открытки zéleń. Витрина ещё готовится.',
};

export default function CatalogPage() {
  return (
    <Container size="narrow">
      <SectionHeading as="h1">Каталог</SectionHeading>
      <p className="mt-4">
        Витрина ещё готовится. Скоро здесь появятся букеты, подарки и открытки.
      </p>
    </Container>
  );
}
