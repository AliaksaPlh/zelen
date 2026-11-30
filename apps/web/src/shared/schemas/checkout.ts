import { z } from 'zod';

export const fulfillmentValues = ['yandex', 'courier', 'pickup'] as const;

export type Fulfillment = (typeof fulfillmentValues)[number];

export const deliveryIntervalOptions = [
  { value: 'morning', label: '9:00–12:00' },
  { value: 'afternoon', label: '12:00–17:00' },
  { value: 'evening', label: 'после 20:00' },
] as const;

export const phoneRegionOptions = [
  { value: 'ru', label: 'Россия (+7)' },
  { value: 'pl', label: 'Польша (+48)' },
  { value: 'lt', label: 'Литва (+370)' },
  { value: 'lv', label: 'Латвия (+371)' },
  { value: 'ua', label: 'Украина (+380)' },
  { value: 'kz', label: 'Казахстан (+7)' },
  { value: 'other', label: 'Другая страна' },
] as const;

const intervalValues = new Set<string>(
  deliveryIntervalOptions.map((option) => option.value),
);
const regionValues = new Set<string>(
  phoneRegionOptions.map((option) => option.value),
);

export const checkoutFormSchema = z
  .object({
    name: z.string(),
    foreignPhone: z.boolean(),
    phoneRegion: z.string(),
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
      issue(ctx, 'name', 'Укажите имя');
    }

    if (value.foreignPhone) {
      if (!regionValues.has(value.phoneRegion)) {
        issue(ctx, 'phoneRegion', 'Выберите страну');
      }
      if (!isInternationalPhone(value.phone)) {
        issue(ctx, 'phone', 'Укажите номер телефона');
      }
    } else if (!isBelarusPhone(value.phone)) {
      issue(ctx, 'phone', 'Укажите номер Беларуси, например +375 29 123-45-67');
    }

    if (
      fulfillmentNeedsAddress(value.fulfillment) &&
      value.address.trim() === ''
    ) {
      issue(ctx, 'address', 'Укажите адрес доставки');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value.date)) {
      issue(ctx, 'date', 'Укажите дату');
    }

    if (
      fulfillmentNeedsInterval(value.fulfillment) &&
      !intervalValues.has(value.interval)
    ) {
      issue(ctx, 'interval', 'Выберите интервал');
    }

    if (value.gift) {
      if (value.recipientName.trim() === '') {
        issue(ctx, 'recipientName', 'Укажите имя получателя');
      }
      if (digits(value.recipientPhone).length < 6) {
        issue(ctx, 'recipientPhone', 'Укажите телефон получателя');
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

function isBelarusPhone(value: string) {
  const phone = digits(value);
  return (
    /^375\d{9}$/.test(phone) ||
    /^80\d{9}$/.test(phone) ||
    /^(25|29|33|44)\d{7}$/.test(phone)
  );
}

function isInternationalPhone(value: string) {
  const phone = digits(value);
  return phone.length >= 8 && phone.length <= 15;
}
