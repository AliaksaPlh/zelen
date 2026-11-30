import type { Metadata } from 'next';
import type { ComponentType } from 'react';
import { getTranslations } from 'next-intl/server';
import { Bloom } from '@/components/ui/bloom';
import { Button } from '@/components/ui/button';
import { InfoCard } from '@/components/ui/info-card';
import {
  CardIcon,
  CashIcon,
  CourierIcon,
  InfoIcon,
  ParcelIcon,
  ReceiptIcon,
  StoreIcon,
} from '@/components/ui/line-icons';
import { SectionHeading } from '@/components/ui/section-heading';
import { OpenStatus } from '@/features/shop/open-status';
import {
  paymentMethodIds,
  type PaymentMethodId,
} from '@/shared/config/payment';
import { shop } from '@/shared/config/shop';
import { riseIn } from '@/shared/lib/rise-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('deliveryTitle'),
    description: t('deliveryDescription'),
  };
}

const stepKeys = ['step1', 'step2', 'step3'] as const;

const paymentIcons: Record<
  PaymentMethodId,
  ComponentType<{ className?: string }>
> = {
  card: CardIcon,
  erip: ReceiptIcon,
  cash: CashIcon,
};

export default async function DeliveryPage() {
  const t = await getTranslations('delivery');
  const place = await getTranslations('shop');
  const payment = await getTranslations('payment');
  const common = await getTranslations('common');

  return (
    <div className="flex flex-col gap-14">
      <div className="max-w-2xl">
        <div className="rise-in" style={riseIn(0)}>
          <SectionHeading as="h1">{t('title')}</SectionHeading>
        </div>
        <p className="rise-in mt-4" style={riseIn(1)}>
          {t('lead', { district: place('districtIn'), hours: shop.hours })}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InfoCard
          icon={<CourierIcon />}
          title={t('courierTitle')}
          className="rise-in"
          style={riseIn(2)}
        >
          <p>{t('courierBody')}</p>
        </InfoCard>
        <InfoCard
          icon={<ParcelIcon />}
          title={t('yandexTitle')}
          className="rise-in"
          style={riseIn(3)}
        >
          <p>{t('yandexBody')}</p>
        </InfoCard>
        <InfoCard
          icon={<StoreIcon />}
          title={t('pickupTitle')}
          className="rise-in"
          style={riseIn(4)}
        >
          <p>
            {t('pickupBody', {
              address: place('address'),
              district: place('district'),
              hours: shop.hours,
            })}
          </p>
          <OpenStatus />
        </InfoCard>
      </div>

      <section className="reveal-on-scroll flex flex-col gap-8">
        <SectionHeading>{t('howTitle')}</SectionHeading>
        <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
          <span
            aria-hidden="true"
            className="draw-on-scroll bg-brand-purple/30 absolute top-6 bottom-6 left-[23px] w-0.5 origin-top [--draw-from:1_0] md:top-6 md:right-[16.67%] md:bottom-auto md:left-[16.67%] md:h-0.5 md:w-auto md:origin-left md:[--draw-from:0_1]"
          />
          {stepKeys.map((step, index) => (
            <li
              key={step}
              className="group relative flex items-start gap-4 md:flex-col md:items-center md:text-center"
            >
              <span
                aria-hidden="true"
                className="bg-brand-purple text-background font-display ring-background group-hover:bg-brand-green relative inline-flex size-12 shrink-0 items-center justify-center rounded-full text-lg ring-8 transition-[scale,background-color] duration-300 motion-safe:group-hover:scale-110"
              >
                {index + 1}
              </span>
              <p className="pt-2.5 md:max-w-56 md:pt-0">{t(step)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="reveal-on-scroll flex flex-col gap-6">
        <SectionHeading>{t('payTitle')}</SectionHeading>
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

      <section className="reveal-on-scroll bg-brand-purple/10 rounded-card flex flex-col items-center gap-5 px-6 py-10 text-center sm:flex-row sm:text-left">
        <Bloom className="w-28 shrink-0" />
        <div className="flex flex-col items-center gap-4 sm:items-start">
          <SectionHeading>{t('ready')}</SectionHeading>
          <Button href="/catalog" arrow>
            {common('browse')}
          </Button>
        </div>
      </section>
    </div>
  );
}
