import { z } from 'zod';

export const fulfillmentValues = ['yandex', 'courier', 'pickup'] as const;

export type Fulfillment = (typeof fulfillmentValues)[number];

export const deliveryIntervals = ['morning', 'afternoon', 'evening'] as const;

export type DeliveryInterval = (typeof deliveryIntervals)[number];

const intervalValues = new Set<string>(deliveryIntervals);

// Longest calling code first, so +375 is not treated as a generic number.
const callingCodes = [
  { prefix: '995', nationalDigits: 9 },
  { prefix: '375', nationalDigits: 9 },
  { prefix: '48', nationalDigits: 9 },
  { prefix: '7', nationalDigits: 10 },
  { prefix: '1', nationalDigits: 10 },
] as const;

function compactPhone(value: string) {
  return value.trim().replace(/[\s().-]/g, '');
}

function isInternationalPhone(value: string) {
  const phone = compactPhone(value);
  if (!/^\+[1-9]\d+$/.test(phone)) return false;

  const digits = phone.slice(1);
  const callingCode = callingCodes.find((code) =>
    digits.startsWith(code.prefix),
  );
  if (callingCode) {
    return (
      digits.length === callingCode.prefix.length + callingCode.nationalDigits
    );
  }

  return digits.length >= 7 && digits.length <= 15;
}

// Spaces, dashes, and brackets are allowed. The stored value is compact.
export const internationalPhoneSchema = z
  .string()
  .trim()
  .min(1, 'phone')
  .refine(isInternationalPhone, 'phone')
  .transform(compactPhone);

const checkoutFields = {
  name: z.string(),
  fulfillment: z.enum(fulfillmentValues),
  address: z.string(),
  date: z.string(),
  interval: z.string(),
  gift: z.boolean(),
  recipientName: z.string(),
  postcard: z.string(),
  comment: z.string(),
};

// Saved orders keep the phone text as it was stored. New requests use
// `checkoutFormSchema`, which requires an international number.
export const storedCustomerSchema = z.object({
  ...checkoutFields,
  phone: z.string(),
  recipientPhone: z.string(),
});

export const checkoutFormSchema = z
  .object({
    ...checkoutFields,
    phone: internationalPhoneSchema,
    recipientPhone: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.name.trim() === '') {
      issue(ctx, 'name', 'name');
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
      if (!internationalPhoneSchema.safeParse(value.recipientPhone).success) {
        issue(ctx, 'recipientPhone', 'recipientPhone');
      }
    }
  })
  .transform((value) => {
    if (!value.gift) return { ...value, recipientPhone: '' };
    const phone = internationalPhoneSchema.safeParse(value.recipientPhone);
    return phone.success ? { ...value, recipientPhone: phone.data } : value;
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
