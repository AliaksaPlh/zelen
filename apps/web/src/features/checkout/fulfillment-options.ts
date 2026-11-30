import type { ComponentType } from 'react';
import { CourierIcon, ParcelIcon, StoreIcon } from '@/components/ui/line-icons';
import {
  deliveryIntervalOptions,
  type Fulfillment,
} from '@/shared/schemas/checkout';
import { shop } from '@/shared/config/shop';

export const fulfillmentOptions: {
  value: Fulfillment;
  label: string;
  hint: string;
  Icon: ComponentType<{ className?: string }>;
}[] = [
  {
    value: 'yandex',
    label: 'Яндекс доставка',
    hint: 'По тарифу Яндекс Доставки',
    Icon: ParcelIcon,
  },
  {
    value: 'courier',
    label: 'Курьерская доставка',
    hint: 'По Минску в удобный интервал',
    Icon: CourierIcon,
  },
  {
    value: 'pickup',
    label: 'Самовывоз',
    hint: shop.address,
    Icon: StoreIcon,
  },
];

export function fulfillmentLabel(value: Fulfillment) {
  return fulfillmentOptions.find((option) => option.value === value)?.label;
}

export function intervalLabel(value: string) {
  return deliveryIntervalOptions.find((option) => option.value === value)
    ?.label;
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

// `value` is the date input's `YYYY-MM-DD`; read it as a calendar day, not a moment.
export function formatOrderDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : dateFormat.format(date);
}
