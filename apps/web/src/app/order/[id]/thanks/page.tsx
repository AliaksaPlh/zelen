import type { Metadata } from 'next';
import type { ComponentType } from 'react';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  CardIcon,
  CashIcon,
  InfoIcon,
  ReceiptIcon,
} from '@/components/ui/line-icons';
import { Price } from '@/components/ui/price';
import { SectionHeading } from '@/components/ui/section-heading';
import { ClearCartOnce } from '@/features/checkout/clear-cart-once';
import {
  formatOrderDate,
  fulfillmentLabel,
  intervalLabel,
} from '@/features/checkout/fulfillment-options';
import { getOrder } from '@/server/orders/orders.service';
import { paymentMethods } from '@/shared/config/payment';
import { riseIn } from '@/shared/lib/rise-in';
import {
  fulfillmentNeedsAddress,
  fulfillmentNeedsInterval,
} from '@/shared/schemas/checkout';
export const dynamic = 'force-dynamic';

type ThanksPageProps = {
  params: Promise<{ id: string }>;
};

const paymentIcons: Record<
  (typeof paymentMethods)[number],
  ComponentType<{ className?: string }>
> = {
  'VISA, Mastercard, Белкарт, МИР': CardIcon,
  ЕРИП: ReceiptIcon,
  Наличными: CashIcon,
};

export async function generateMetadata({
  params,
}: ThanksPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) {
    return { title: 'Заявка не найдена' };
  }

  return {
    title: `Заявка № ${order.id}`,
    description:
      'Магазин получил заявку. Оплата откроется после подтверждения заказа.',
  };
}

export default async function OrderThanksPage({ params }: ThanksPageProps) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const { customer } = order;
  const when = [
    formatOrderDate(customer.date) ?? customer.date,
    fulfillmentNeedsInterval(customer.fulfillment)
      ? intervalLabel(customer.interval)
      : undefined,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <ClearCartOnce orderId={order.id} />
      <div className="rise-in flex items-center gap-4" style={riseIn(0)}>
        <span
          aria-hidden="true"
          className="bg-brand-lime text-brand-green inline-flex size-16 shrink-0 items-center justify-center rounded-full"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              className="check-draw"
              pathLength={1}
              d="M5 12.5l4.5 4.5L19 7.5"
            />
          </svg>
        </span>
        <div>
          <SectionHeading as="h1">Заявка принята</SectionHeading>
          <p className="mt-2">
            Магазин получил заявку № {order.id}. Мы свяжемся с вами, чтобы
            подтвердить заказ.
          </p>
        </div>
      </div>

      <section
        aria-labelledby="thanks-order"
        className="rise-in border-brand-purple/15 rounded-card flex flex-col gap-5 border bg-white/60 p-5 shadow-[0_24px_48px_-36px_rgb(92_34_67/0.7)] sm:p-6"
        style={riseIn(1)}
      >
        <h2 id="thanks-order" className="font-display text-2xl font-semibold">
          Ваш заказ
        </h2>
        <ul className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li
              key={item.productId}
              className="flex items-baseline justify-between gap-3"
            >
              <span className="min-w-0">
                <span className="font-medium">{item.title}</span>
                <span className="text-ink/70"> × {item.quantity}</span>
              </span>
              <Price
                kopecks={item.price * item.quantity}
                className="shrink-0 text-sm font-medium"
              />
            </li>
          ))}
        </ul>
        <dl className="border-brand-purple/30 flex flex-col gap-2 border-t border-dashed pt-4 text-sm">
          <Detail
            label="Получение"
            value={fulfillmentLabel(customer.fulfillment)}
          />
          {fulfillmentNeedsAddress(customer.fulfillment) ? (
            <Detail label="Адрес" value={customer.address} />
          ) : null}
          <Detail label="Дата" value={when} />
          {customer.gift ? (
            <Detail
              label="Получатель"
              value={`${customer.recipientName}, ${customer.recipientPhone}`}
            />
          ) : null}
          {customer.postcard !== '' ? (
            <Detail label="Открытка" value={customer.postcard} />
          ) : null}
        </dl>
        <div className="border-brand-purple/30 flex items-baseline justify-between gap-3 border-t border-dashed pt-4">
          <span className="text-lg">Итого</span>
          <Price
            kopecks={order.total}
            className="font-display text-brand-purple text-2xl"
          />
        </div>
        <p className="text-ink/70 -mt-2 text-sm">
          Стоимость доставки в сумму не входит.
        </p>
      </section>

      <section
        aria-labelledby="thanks-payment"
        className="rise-in flex flex-col gap-4"
        style={riseIn(2)}
      >
        <SectionHeading id="thanks-payment">Оплата</SectionHeading>
        <ul className="grid gap-3 sm:grid-cols-3">
          {paymentMethods.map((method) => {
            const Icon = paymentIcons[method];
            return (
              <li
                key={method}
                className="group border-brand-purple/20 rounded-card hover:border-brand-purple/50 flex items-center gap-3 border bg-white/50 p-4 transition-[border-color,translate] duration-300 motion-safe:hover:-translate-y-0.5"
              >
                <span className="bg-brand-lime/50 text-brand-green inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-[rotate,scale] duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-8">
                  <Icon className="size-5" />
                </span>
                <span className="font-medium">{method}</span>
              </li>
            );
          })}
        </ul>
        <p className="bg-brand-purple/10 rounded-card flex items-start gap-3 p-4">
          <InfoIcon className="text-brand-purple mt-0.5 size-5 shrink-0" />
          Оплатить заказ можно после того, как магазин его подтвердит.
        </p>
      </section>

      <div className="rise-in" style={riseIn(3)}>
        <Button href="/catalog" arrow>
          В каталог
        </Button>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink/70 shrink-0">{label}</dt>
      <dd className="text-right font-medium whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
