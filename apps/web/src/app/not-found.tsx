import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Страница не найдена',
  description: 'Такой страницы на сайте zéleń нет.',
};

export default function NotFound() {
  return (
    <Container size="narrow">
      <p className="text-brand-purple font-display text-6xl">404</p>
      <SectionHeading as="h1" className="mt-4">
        Такой страницы нет
      </SectionHeading>
      <p className="mt-4">
        Ссылка устарела или адрес набран с ошибкой. Вернитесь на главную или
        откройте каталог.
      </p>
      <Button href="/" arrow className="mt-8">
        На главную
      </Button>
    </Container>
  );
}
