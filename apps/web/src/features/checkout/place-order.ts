import { createOrder } from '@/api/orders';
import type { CheckoutFormValues } from '@/shared/schemas/checkout';
import type { CreateOrderResult } from '@/shared/schemas/order';

// Stops a second click before the submit button's disabled state paints.
let submitLocked = false;

type OrderLineInput = { id: string; quantity: number };

export function unlockOrderSubmit() {
  submitLocked = false;
}

export async function placeOrder(
  values: CheckoutFormValues,
  items: OrderLineInput[],
): Promise<
  | { ok: true; order: CreateOrderResult }
  | { ok: false; ignored: true }
  | { ok: false; ignored: false; error: unknown }
> {
  if (submitLocked) return { ok: false, ignored: true };
  submitLocked = true;

  try {
    const order = await createOrder({ items, customer: values });
    return { ok: true, order };
  } catch (error) {
    submitLocked = false;
    return { ok: false, ignored: false, error };
  }
}
