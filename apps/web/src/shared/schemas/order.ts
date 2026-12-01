import { z } from 'zod';
import {
  checkoutFormSchema,
  storedCustomerSchema,
} from '@/shared/schemas/checkout';

// Client sends product id and quantity. The server reads prices from the catalog.
export const createOrderItemSchema = z.strictObject({
  id: z.string().min(1).max(64),
  quantity: z.int().min(1).max(99),
});

const textLimit = 2000;

export const createOrderInputSchema = z
  .strictObject({
    items: z.array(createOrderItemSchema).min(1).max(30),
    customer: checkoutFormSchema,
  })
  .superRefine((value, ctx) => {
    const customer = value.customer;
    const fields = [
      customer.name,
      customer.phone,
      customer.address,
      customer.date,
      customer.interval,
      customer.recipientName,
      customer.recipientPhone,
      customer.postcard,
      customer.comment,
    ];
    if (fields.some((field) => field.length > textLimit)) {
      ctx.addIssue({ code: 'custom', message: 'Order field is too long' });
    }
  });

export const orderStatusSchema = z.literal('new');

export const createOrderResultSchema = z.strictObject({
  id: z.string().regex(/^[1-9]\d{7}$/),
  status: orderStatusSchema,
  total: z.int().positive(),
});

export const createOrderResponseSchema = z.strictObject({
  data: createOrderResultSchema,
});

export const orderLineSchema = z.strictObject({
  productId: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  price: z.int().positive(),
  quantity: z.int().min(1).max(99),
});

export const storedOrderSchema = z
  .strictObject({
    id: z.string().regex(/^[1-9]\d{7}$/),
    status: orderStatusSchema,
    currency: z.literal('BYN'),
    total: z.int().positive(),
    createdAt: z.iso.datetime(),
    items: z.array(orderLineSchema).min(1).max(30),
    customer: storedCustomerSchema,
  })
  .superRefine((order, ctx) => {
    const sum = order.items.reduce(
      (total, line) => total + line.price * line.quantity,
      0,
    );
    if (sum !== order.total) {
      ctx.addIssue({
        code: 'custom',
        message: 'Order total does not match item prices',
      });
    }
  });

export const orderFileSchema = z.strictObject({
  orders: z.array(storedOrderSchema),
});

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;
export type CreateOrderResult = z.infer<typeof createOrderResultSchema>;
export type StoredOrder = z.infer<typeof storedOrderSchema>;
