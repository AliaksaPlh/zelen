'use client';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { AnimatePresence, m } from 'motion/react';
import Image from 'next/image';
import { AnimatedPrice } from '@/components/ui/animated-price';
import { Price } from '@/components/ui/price';
import {
  formatOrderDate,
  fulfillmentLabel,
  intervalLabel,
} from '@/features/checkout/fulfillment-options';
import { fulfillmentNeedsInterval } from '@/shared/schemas/checkout';
import { selectTotalAmount, useCartStore, type CartItem } from '@/stores/cart';
import { useCheckoutStore } from '@/stores/checkout';

export function CheckoutSummary({ className }: { className?: string }) {
  const items = useCartStore((state) => state.items);
  const total = useCartStore(selectTotalAmount);
  const fulfillment = useCheckoutStore((state) => state.fulfillment);
  const date = useCheckoutStore((state) => state.date);
  const interval = useCheckoutStore((state) => state.interval);
  const [listRef] = useAutoAnimate<HTMLUListElement>();
  const dateText = date ? formatOrderDate(date) : null;
  const intervalText = fulfillmentNeedsInterval(fulfillment)
    ? intervalLabel(interval)
    : undefined;

  return (
    <aside
      className={[
        'border-brand-purple/15 rounded-card flex flex-col gap-5 border bg-white/60 p-5 shadow-[0_24px_48px_-36px_rgb(92_34_67/0.7)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <h2 className="font-display text-2xl font-semibold">Ваш заказ</h2>
      <ul ref={listRef} className="flex flex-col gap-4">
        {items.map((item) => (
          <SummaryLine key={item.productId} item={item} />
        ))}
      </ul>
      <dl className="border-brand-purple/30 flex flex-col gap-2 border-t border-dashed pt-4 text-sm">
        <SummaryRow label="Получение" value={fulfillmentLabel(fulfillment)} />
        <SummaryRow
          label="Дата"
          value={
            dateText
              ? [dateText, intervalText].filter(Boolean).join(', ')
              : undefined
          }
        />
      </dl>
      <div className="border-brand-purple/30 flex items-baseline justify-between gap-3 border-t border-dashed pt-4">
        <span className="text-lg">Итого</span>
        <AnimatedPrice
          kopecks={total}
          className="font-display text-brand-purple text-2xl"
        />
      </div>
      <p className="text-ink/70 -mt-2 text-sm">
        Стоимость доставки в сумму не входит.
      </p>
    </aside>
  );
}

function SummaryLine({ item }: { item: CartItem }) {
  return (
    <li className="flex items-center gap-3">
      <div className="relative shrink-0">
        <div className="bg-brand-purple/10 rounded-card relative size-14 overflow-hidden">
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
        {item.quantity > 1 ? (
          <span className="bg-brand-purple text-background absolute -top-1.5 -right-1.5 inline-flex size-5 items-center justify-center rounded-full text-xs font-medium tabular-nums">
            {item.quantity}
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="leading-tight font-medium">{item.title}</span>
        <span className="text-ink/70 text-sm">
          {item.quantity} × <Price kopecks={item.price} />
        </span>
      </div>
      <Price
        kopecks={item.price * item.quantity}
        className="shrink-0 text-sm font-medium"
      />
    </li>
  );
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-ink/70">{label}</dt>
      <dd className="text-right font-medium">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={value ?? 'empty'}
            className="inline-block"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            {value ?? '—'}
          </m.span>
        </AnimatePresence>
      </dd>
    </div>
  );
}
