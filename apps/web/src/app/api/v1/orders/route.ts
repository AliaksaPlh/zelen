import { OrderError, createOrder } from '@/server/orders/orders.service';
import { env } from '@/shared/config/env';
import { apiErrorSchema } from '@/shared/schemas/api-error';
import {
  createOrderInputSchema,
  createOrderResultSchema,
} from '@/shared/schemas/order';

export const runtime = 'nodejs';

function errorResponse(message: string, code: string, status: number) {
  return Response.json(apiErrorSchema.parse({ message, code }), { status });
}

function isTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  return origin === new URL(env.NEXT_PUBLIC_APP_URL).origin;
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return errorResponse('Forbidden', 'forbidden', 403);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse('Invalid order', 'invalid_order', 400);
  }

  const parsed = createOrderInputSchema.safeParse(payload);
  if (!parsed.success) {
    return errorResponse('Invalid order', 'invalid_order', 400);
  }

  try {
    const order = await createOrder(parsed.data);
    return Response.json({
      data: createOrderResultSchema.parse({
        id: order.id,
        status: order.status,
        total: order.total,
      }),
    });
  } catch (error) {
    if (error instanceof OrderError) {
      return errorResponse(error.message, error.code, 400);
    }
    // Do not log the request body: it contains the customer's phone and address.
    console.error('create order failed');
    return errorResponse('Could not create order', 'order_failed', 500);
  }
}
