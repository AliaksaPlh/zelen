// Shown on the delivery page and on the order thanks page. No charge yet.
export const paymentMethodIds = ['card', 'erip', 'cash'] as const;

export type PaymentMethodId = (typeof paymentMethodIds)[number];
