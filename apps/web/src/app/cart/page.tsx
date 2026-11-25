import type { Metadata } from 'next';
import { CartContents } from '@/features/cart/cart-contents';
import { SectionHeading } from '@/components/ui/section-heading';

export const metadata: Metadata = {
  title: 'Корзина',
  description: 'Товары, которые вы отложили в корзину zéleń.',
};

export default function CartPage() {
  return (
    <div>
      <SectionHeading as="h1">Корзина</SectionHeading>
      <CartContents />
    </div>
  );
}
