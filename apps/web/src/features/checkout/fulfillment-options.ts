import type { ComponentType } from 'react';
import { CourierIcon, ParcelIcon, StoreIcon } from '@/components/ui/line-icons';
import type { Locale } from '@/shared/i18n/locales';
import {
  deliveryIntervals,
  type DeliveryInterval,
  type Fulfillment,
} from '@/shared/schemas/checkout';

export const fulfillmentChoices: {
  value: Fulfillment;
  Icon: ComponentType<{ className?: string }>;
}[] = [
  { value: 'yandex', Icon: ParcelIcon },
  { value: 'courier', Icon: CourierIcon },
  { value: 'pickup', Icon: StoreIcon },
];

export function isDeliveryInterval(value: string): value is DeliveryInterval {
  return (deliveryIntervals as readonly string[]).includes(value);
}

// `value` is the date input's `YYYY-MM-DD`; read it as a calendar day, not a moment.
export function formatOrderDate(value: string, locale: Locale) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(date);
}
