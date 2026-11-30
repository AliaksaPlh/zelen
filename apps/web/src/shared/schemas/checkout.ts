import { z } from 'zod';

export const fulfillmentValues = ['yandex', 'courier', 'pickup'] as const;

export type Fulfillment = (typeof fulfillmentValues)[number];

export const deliveryIntervals = ['morning', 'afternoon', 'evening'] as const;

export type DeliveryInterval = (typeof deliveryIntervals)[number];

const intervalValues = new Set<string>(deliveryIntervals);

export const checkoutFormSchema = z
  .object({
    name: z.string(),
    phone: z.string(),
    fulfillment: z.enum(fulfillmentValues),
    address: z.string(),
    date: z.string(),
    interval: z.string(),
    gift: z.boolean(),
    recipientName: z.string(),
    recipientPhone: z.string(),
    postcard: z.string(),
    comment: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.name.trim() === '') {
      issue(ctx, 'name', 'name');
    }

    if (!isPhone(value.phone)) {
      issue(ctx, 'phone', 'phone');
    }

    if (
      fulfillmentNeedsAddress(value.fulfillment) &&
      value.address.trim() === ''
    ) {
      issue(ctx, 'address', 'address');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value.date)) {
      issue(ctx, 'date', 'date');
    }

    if (
      fulfillmentNeedsInterval(value.fulfillment) &&
      !intervalValues.has(value.interval)
    ) {
      issue(ctx, 'interval', 'interval');
    }

    if (value.gift) {
      if (value.recipientName.trim() === '') {
        issue(ctx, 'recipientName', 'recipientName');
      }
      if (digits(value.recipientPhone).length < 6) {
        issue(ctx, 'recipientPhone', 'recipientPhone');
      }
    }
  });

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export function fulfillmentNeedsAddress(fulfillment: Fulfillment) {
  return fulfillment === 'yandex' || fulfillment === 'courier';
}

export function fulfillmentNeedsInterval(fulfillment: Fulfillment) {
  return fulfillment === 'courier';
}

function issue(
  ctx: z.core.$RefinementCtx,
  path: keyof CheckoutFormValues,
  message: string,
) {
  ctx.addIssue({ code: 'custom', path: [path], message });
}

function digits(value: string) {
  return value.replace(/\D/g, '');
}

function isPhone(value: string) {
  const phone = digits(value);
  return phone.length >= 6 && phone.length <= 15;
}
