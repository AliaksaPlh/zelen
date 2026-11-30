import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { shop } from '@/shared/config/shop';

export const metadata: Metadata = {
  title: { absolute: 'Цветы и подарки — zéleń' },
  description:
    'zéleń — цветы и подарки в Минске. Доставка по городу и самовывоз в Зелёном Лугу.',
};

export default function Home() {
  return (
    <Container size="narrow">
      <SectionHeading as="h1">zéleń</SectionHeading>
      <p className="mt-4 text-lg">
        Цветы и подарки из {shop.districtFrom}. Собираем букеты и привозим по
        Минску или отдаём в магазине на {shop.address}.
      </p>
      <Button href="/catalog" className="mt-8">
        Смотреть букеты
      </Button>
    </Container>
  );
}
