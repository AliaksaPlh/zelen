import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('header');

  return (
    <a
      href="#content"
      className="focus:bg-background focus:text-ink focus:rounded-pill sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:no-underline"
    >
      {t('skip')}
    </a>
  );
}
