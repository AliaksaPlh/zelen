import { ApiError } from '@/api/http';

const messages: Record<string, string> = {
  product_not_found:
    'Один из товаров больше не продаётся. Вернитесь в корзину и обновите заказ.',
  product_unavailable:
    'Один из товаров сейчас недоступен. Вернитесь в корзину и уберите его из заказа.',
  duplicate_item:
    'В заявке повторяется товар. Обновите корзину и попробуйте ещё раз.',
};

const fallback = 'Не получилось отправить заявку. Попробуйте ещё раз.';

export function orderErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return messages[error.code] ?? fallback;
  }
  return fallback;
}
