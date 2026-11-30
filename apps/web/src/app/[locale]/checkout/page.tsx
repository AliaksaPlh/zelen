import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CheckoutForm } from '@/features/checkout/checkout-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('checkoutTitle'),
    description: t('checkoutDescription'),
  };
}

export default function CheckoutPage() {
  return <CheckoutForm />;
}
