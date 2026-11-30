import { getProductById } from '@/server/catalog/catalog.service';
import { notifyShop } from '@/server/notifications/notify-shop';
import { appendOrder, findOrder } from '@/server/orders/order-store';
import {
  checkoutFormSchema,
  fulfillmentNeedsAddress,
  fulfillmentNeedsInterval,
  type CheckoutFormValues,
} from '@/shared/schemas/checkout';
import {
  createOrderInputSchema,
  type CreateOrderInput,
  type StoredOrder,
} from '@/shared/schemas/order';

type OrderLine = StoredOrder['items'][number];

type OrderErrorCode =
  'product_not_found' | 'product_unavailable' | 'duplicate_item';

export class OrderError extends Error {
  readonly code: OrderErrorCode;

  constructor(code: OrderErrorCode, message: string) {
    super(message);
    this.name = 'OrderError';
    this.code = code;
  }
}

export async function createOrder(
  input: CreateOrderInput,
): Promise<StoredOrder> {
  const parsed = createOrderInputSchema.parse(input);
  const seen = new Set<string>();
  const items: OrderLine[] = [];

  for (const item of parsed.items) {
    if (seen.has(item.id)) {
      throw new OrderError('duplicate_item', 'Duplicate product in order');
    }
    seen.add(item.id);

    const product = getProductById(item.id);
    if (!product) {
      throw new OrderError('product_not_found', 'Product not found');
    }
    if (!product.isAvailable) {
      throw new OrderError('product_unavailable', 'Product is unavailable');
    }

    items.push({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      quantity: item.quantity,
    });
  }

  const total = items.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  if (!Number.isSafeInteger(total) || total <= 0) {
    throw new Error('Invalid order total');
  }

  const order = await appendOrder({
    status: 'new',
    currency: 'BYN',
    total,
    items,
    customer: checkoutFormSchema.parse(normalizeCustomer(parsed.customer)),
  });
  // Saved first. A missed Telegram message is retried and logged, not fatal.
  await notifyShop(order);
  return order;
}

export function getOrder(id: string): Promise<StoredOrder | null> {
  return findOrder(id);
}

function normalizeCustomer(customer: CheckoutFormValues): CheckoutFormValues {
  const needsAddress = fulfillmentNeedsAddress(customer.fulfillment);
  const needsInterval = fulfillmentNeedsInterval(customer.fulfillment);

  return {
    name: customer.name.trim(),
    foreignPhone: customer.foreignPhone,
    phoneRegion: customer.foreignPhone ? customer.phoneRegion : 'by',
    phone: customer.phone.trim(),
    fulfillment: customer.fulfillment,
    address: needsAddress ? customer.address.trim() : '',
    date: customer.date.trim(),
    interval: needsInterval ? customer.interval : '',
    gift: customer.gift,
    recipientName: customer.gift ? customer.recipientName.trim() : '',
    recipientPhone: customer.gift ? customer.recipientPhone.trim() : '',
    postcard: customer.postcard.trim(),
    comment: customer.comment.trim(),
  };
}
