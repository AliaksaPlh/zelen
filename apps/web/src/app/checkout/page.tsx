import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Оформление заказа',
  description:
    'Заявка на букет zéleń. Оплата откроется после подтверждения заказа.',
};

export default function CheckoutPage() {
  return (
    <div className="flex flex-col items-start gap-6">
      <SectionHeading as="h1">Оформление заказа</SectionHeading>
      <p className="max-w-xl">
        Форма заявки ещё готовится. Оплатить на сайте пока нельзя: магазин
        сначала подтверждает заказ.
      </p>
      <Button href="/cart" variant="secondary">
        Вернуться в корзину
      </Button>
    </div>
  );
}
