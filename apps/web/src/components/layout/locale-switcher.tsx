'use client';

import { m } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { asLocale, locales, type Locale } from '@/shared/i18n/locales';

export function LocaleSwitcher() {
  const t = useTranslations('locale');
  const locale = asLocale(useLocale());
  const pathname = usePathname();
  const router = useRouter();

  function select(next: Locale) {
    if (next === locale) return;
    const query = window.location.search.replace(/^\?/, '');
    router.replace(query ? { pathname, query } : pathname, { locale: next });
  }

  return (
    <div
      role="group"
      aria-label={t('label')}
      className="border-brand-purple/15 relative ml-1 inline-flex rounded-full border bg-white/70 p-0.5"
    >
      {locales.map((code) => {
        const selected = code === locale;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={selected}
            onClick={() => select(code)}
            className={[
              'relative isolate inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2 text-[0.68rem] font-semibold tracking-[0.14em] active:scale-100',
              selected
                ? 'text-background'
                : 'text-ink/45 hover:text-brand-purple',
            ].join(' ')}
          >
            {selected ? (
              <m.span
                layoutId="locale-thumb"
                aria-hidden="true"
                className="bg-brand-purple absolute inset-0 -z-10 rounded-full shadow-[0_8px_16px_-10px_rgb(92_34_67/0.95)]"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            ) : null}
            {t(code)}
          </button>
        );
      })}
    </div>
  );
}
