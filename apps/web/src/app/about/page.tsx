import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { shop } from '@/shared/config/shop';

export const metadata: Metadata = {
  title: 'О магазине',
  description:
    'zéleń — магазин цветов и подарков в Зелёном Лугу. Букеты, открытки и небольшие подарки.',
};

export default function AboutPage() {
  return (
    <Container size="narrow" className="flex flex-col gap-4">
      <SectionHeading as="h1">О магазине</SectionHeading>
      <p>
        zéleń — магазин цветов и подарков в {shop.districtIn}. Мы собираем
        букеты и держим рядом открытки и небольшие подарки, чтобы праздник можно
        было собрать в одном месте.
      </p>
      <p>
        Точка на {shop.address}. Доставляем по Минску и отдаём заказы на
        самовывоз, {shop.hours}.
      </p>
    </Container>
  );
}
