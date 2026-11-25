import type { Metadata } from 'next';
import Image from 'next/image';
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
      <Image
        src="/brand/logo.png"
        alt=""
        width={160}
        height={160}
        priority
        className="size-32 sm:size-40"
      />
      <SectionHeading as="h1" className="mt-6">
        zéleń
      </SectionHeading>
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
