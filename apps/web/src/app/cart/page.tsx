import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Корзина',
  description: 'Корзина zéleń. Пока в ней нет товаров.',
};

export default function CartPage() {
  return (
    <Container size="narrow">
      <SectionHeading as="h1">Корзина</SectionHeading>
      <p className="mt-3">Пока пусто.</p>
    </Container>
  );
}
