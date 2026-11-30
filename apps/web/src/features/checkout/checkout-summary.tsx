'use client';

import Image from 'next/image';
import { Price } from '@/components/ui/price';
import { selectTotalAmount, useCartStore, type CartItem } from '@/stores/cart';

export function CheckoutSummary({ className }: { className?: string }) {
  const items = useCartStore((state) => state.items);
  const total = useCartStore(selectTotalAmount);

  return (
    <aside
      className={[
        'border-brand-purple/15 rounded-card flex flex-col gap-4 border p-5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <h2 className="font-display text-2xl font-semibold">Ваш заказ</h2>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <SummaryLine key={item.productId} item={item} />
        ))}
      </ul>
      <p className="text-xl">
        Итого <Price kopecks={total} />
      </p>
      <p className="text-ink/70 text-sm">
        Стоимость доставки в сумму не входит.
      </p>
    </aside>
  );
}

function SummaryLine({ item }: { item: CartItem }) {
  return (
    <li className="flex gap-3">
      <div className="bg-brand-purple/10 rounded-card relative size-14 shrink-0 overflow-hidden">
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="56px"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="leading-tight font-medium">{item.title}</span>
        <span className="text-sm">
          {item.quantity} × <Price kopecks={item.price} />
        </span>
      </div>
      <Price
        kopecks={item.price * item.quantity}
        className="shrink-0 text-sm"
      />
    </li>
  );
}
