import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export function CartTotalNote() {
  const t = useTranslations('cart');

  return (
    <p className="text-ink/70 text-sm">
      {t('note')} <Link href="/delivery">{t('noteLink')}</Link>.
    </p>
  );
}
