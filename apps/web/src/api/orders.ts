import { apiPost } from '@/api/http';
import {
  createOrderInputSchema,
  createOrderResponseSchema,
  type CreateOrderInput,
  type CreateOrderResult,
} from '@/shared/schemas/order';

export async function createOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  const body = createOrderInputSchema.parse(input);
  const response = await apiPost(
    '/api/v1/orders',
    createOrderResponseSchema,
    body,
  );
  return response.data;
}
