import type { Metadata } from 'next';
import { CartContents } from '@/features/cart/cart-contents';
import { SectionHeading } from '@/components/ui/section-heading';
import { riseIn } from '@/shared/lib/rise-in';

export const metadata: Metadata = {
  title: 'Корзина',
  description: 'Товары, которые вы отложили в корзину zéleń.',
};

export default function CartPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="rise-in max-w-xl" style={riseIn(0)}>
        <SectionHeading as="h1">Корзина</SectionHeading>
        <p className="mt-3">
          Проверьте состав и оформите заявку. Доставку согласуем, когда магазин
          подтвердит заказ.
        </p>
      </div>
      <CartContents />
    </div>
  );
}
