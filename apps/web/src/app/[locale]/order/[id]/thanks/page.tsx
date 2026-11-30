import type { Metadata } from 'next';
import type { ComponentType } from 'react';
import { getLocale, getTranslations } from 'next-intl/server';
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
  isDeliveryInterval,
} from '@/features/checkout/fulfillment-options';
import { getOrder } from '@/server/orders/orders.service';
import { getProductById } from '@/server/catalog/catalog.service';
import {
  paymentMethodIds,
  type PaymentMethodId,
} from '@/shared/config/payment';
import { asLocale } from '@/shared/i18n/locales';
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
  PaymentMethodId,
  ComponentType<{ className?: string }>
> = {
  card: CardIcon,
  erip: ReceiptIcon,
  cash: CashIcon,
};

export async function generateMetadata({
  params,
}: ThanksPageProps): Promise<Metadata> {
  const { id } = await params;
  const t = await getTranslations('meta');
  const order = await getOrder(id);
  if (!order) {
    return { title: t('thanksMissingTitle') };
  }

  return {
    title: t('thanksTitle', { id: order.id }),
    description: t('thanksDescription'),
  };
}

export default async function OrderThanksPage({ params }: ThanksPageProps) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const locale = asLocale(await getLocale());
  const t = await getTranslations('thanks');
  const common = await getTranslations('common');
  const fulfillment = await getTranslations('fulfillment');
  const intervals = await getTranslations('intervals');
  const payment = await getTranslations('payment');
  const { customer } = order;
  const when = [
    formatOrderDate(customer.date, locale) ?? customer.date,
    fulfillmentNeedsInterval(customer.fulfillment) &&
    isDeliveryInterval(customer.interval)
      ? intervals(customer.interval)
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
          <SectionHeading as="h1">{t('title')}</SectionHeading>
          <p className="mt-2">{t('lead', { id: order.id })}</p>
        </div>
      </div>

      <section
        aria-labelledby="thanks-order"
        className="rise-in border-brand-purple/15 rounded-card flex flex-col gap-5 border bg-white/60 p-5 shadow-[0_24px_48px_-36px_rgb(92_34_67/0.7)] sm:p-6"
        style={riseIn(1)}
      >
        <h2 id="thanks-order" className="font-display text-2xl font-semibold">
          {t('yours')}
        </h2>
        <ul className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li
              key={item.productId}
              className="flex items-baseline justify-between gap-3"
            >
              <span className="min-w-0">
                <span className="font-medium">
                  {getProductById(item.productId, locale)?.title ?? item.title}
                </span>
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
            label={t('receiving')}
            value={fulfillment(customer.fulfillment)}
          />
          {fulfillmentNeedsAddress(customer.fulfillment) ? (
            <Detail label={t('address')} value={customer.address} />
          ) : null}
          <Detail label={t('date')} value={when} />
          {customer.gift ? (
            <Detail
              label={t('recipient')}
              value={`${customer.recipientName}, ${customer.recipientPhone}`}
            />
          ) : null}
          {customer.postcard !== '' ? (
            <Detail label={t('postcard')} value={customer.postcard} />
          ) : null}
        </dl>
        <div className="border-brand-purple/30 flex items-baseline justify-between gap-3 border-t border-dashed pt-4">
          <span className="text-lg">{common('total')}</span>
          <Price
            kopecks={order.total}
            className="font-display text-brand-purple text-2xl"
          />
        </div>
        <p className="text-ink/70 -mt-2 text-sm">{t('deliveryExcluded')}</p>
      </section>

      <section
        aria-labelledby="thanks-payment"
        className="rise-in flex flex-col gap-4"
        style={riseIn(2)}
      >
        <SectionHeading id="thanks-payment">{t('payTitle')}</SectionHeading>
        <ul className="grid gap-3 sm:grid-cols-3">
          {paymentMethodIds.map((method) => {
            const Icon = paymentIcons[method];
            return (
              <li
                key={method}
                className="group border-brand-purple/20 rounded-card hover:border-brand-purple/50 flex items-center gap-3 border bg-white/50 p-4 transition-[border-color,translate] duration-300 motion-safe:hover:-translate-y-0.5"
              >
                <span className="bg-brand-lime/50 text-brand-green inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-[rotate,scale] duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-8">
                  <Icon className="size-5" />
                </span>
                <span className="font-medium">{payment(method)}</span>
              </li>
            );
          })}
        </ul>
        <p className="bg-brand-purple/10 rounded-card flex items-start gap-3 p-4">
          <InfoIcon className="text-brand-purple mt-0.5 size-5 shrink-0" />
          {t('payLater')}
        </p>
      </section>

      <div className="rise-in" style={riseIn(3)}>
        <Button href="/catalog" arrow>
          {t('catalog')}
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
