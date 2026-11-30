import { ApiError } from '@/api/http';

const keys = {
  product_not_found: 'productNotFound',
  product_unavailable: 'productUnavailable',
  duplicate_item: 'duplicateItem',
} as const;

export type OrderErrorKey = (typeof keys)[keyof typeof keys] | 'fallback';

export function orderErrorKey(error: unknown): OrderErrorKey {
  if (error instanceof ApiError && error.code in keys) {
    return keys[error.code as keyof typeof keys];
  }
  return 'fallback';
}
