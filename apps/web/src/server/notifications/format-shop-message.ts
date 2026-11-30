import { shop } from '@/shared/config/shop';
import {
  deliveryIntervalOptions,
  fulfillmentNeedsInterval,
  phoneRegionOptions,
  type CheckoutFormValues,
} from '@/shared/schemas/checkout';
import type { StoredOrder } from '@/shared/schemas/order';

const telegramTextLimit = 4096;

// Integer kopecks, same display as the storefront price. 15050 → "150,50 Br".
const bynFormat = new Intl.NumberFormat('ru-BY', {
  style: 'currency',
  currency: 'BYN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatShopOrderMessage(order: StoredOrder): string {
  const { customer } = order;
  const lines = [
    `Новая заявка № ${order.id}`,
    '',
    'Состав:',
    ...order.items.map((item) => {
      const lineTotal = item.price * item.quantity;
      return `• ${item.title} × ${item.quantity} — ${formatKopecks(lineTotal)}`;
    }),
    `Итого: ${formatKopecks(order.total)}`,
    '',
    `Заказчик: ${customer.name}`,
    `Телефон: ${formatPhone(customer)}`,
    `Получение: ${formatReceipt(customer)}`,
    `Дата: ${formatOrderDate(customer.date)}`,
  ];

  if (fulfillmentNeedsInterval(customer.fulfillment)) {
    const interval = deliveryIntervalOptions.find(
      (option) => option.value === customer.interval,
    );
    if (interval) lines.push(`Интервал: ${interval.label}`);
  }

  if (customer.gift) {
    lines.push(
      `В подарок: ${customer.recipientName}, ${customer.recipientPhone}`,
    );
  }
  if (customer.postcard !== '') lines.push(`Открытка: ${customer.postcard}`);
  if (customer.comment !== '') lines.push(`Комментарий: ${customer.comment}`);

  return clip(lines.join('\n'));
}

function formatKopecks(kopecks: number): string {
  return bynFormat.format(kopecks / 100);
}

function formatPhone(customer: CheckoutFormValues): string {
  if (!customer.foreignPhone) return customer.phone;
  const region = phoneRegionOptions.find(
    (option) => option.value === customer.phoneRegion,
  );
  return region ? `${customer.phone} (${region.label})` : customer.phone;
}

function formatReceipt(customer: CheckoutFormValues): string {
  if (customer.fulfillment === 'pickup') {
    return `самовывоз, ${shop.address}`;
  }
  const method =
    customer.fulfillment === 'yandex'
      ? 'Яндекс доставка'
      : 'Курьерская доставка';
  return `${method}, ${customer.address}`;
}

function formatOrderDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const year = match?.[1];
  const month = match?.[2];
  const day = match?.[3];
  if (!year || !month || !day) return value;
  return `${day}.${month}.${year}`;
}

function clip(text: string): string {
  if (text.length <= telegramTextLimit) return text;
  return `${text.slice(0, telegramTextLimit - 1)}…`;
}
