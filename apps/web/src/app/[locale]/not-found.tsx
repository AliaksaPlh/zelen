import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('notFoundTitle'),
    description: t('notFoundDescription'),
  };
}

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <Container size="narrow">
      <p className="text-brand-purple font-display text-6xl">404</p>
      <SectionHeading as="h1" className="mt-4">
        {t('title')}
      </SectionHeading>
      <p className="mt-4">{t('body')}</p>
      <Button href="/" arrow className="mt-8">
        {t('home')}
      </Button>
    </Container>
  );
}
