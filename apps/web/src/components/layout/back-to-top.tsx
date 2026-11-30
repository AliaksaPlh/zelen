'use client';

import { useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ui/line-icons';

export function BackToTop() {
  const t = useTranslations('footer');
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }}
      className="group/top text-background/80 hover:text-brand-lime inline-flex min-h-11 items-center gap-2 text-sm font-medium"
    >
      {t('backToTop')}
      <span className="border-background/30 group-hover/top:border-brand-lime inline-flex size-9 items-center justify-center rounded-full border transition-[border-color,translate] duration-300 motion-safe:group-hover/top:-translate-y-1">
        <ArrowIcon className="size-4 -rotate-90" />
      </span>
    </button>
  );
}
