import type { Metadata } from 'next';
import { CheckoutForm } from '@/features/checkout/checkout-form';

export const metadata: Metadata = {
  title: 'Оформление заказа',
  description:
    'Заявка на букет zéleń. Оплата откроется после подтверждения заказа.',
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
