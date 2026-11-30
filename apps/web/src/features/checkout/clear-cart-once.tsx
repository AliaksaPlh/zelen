'use client';

import { useEffect } from 'react';
import { useCartStore } from '@/stores/cart';

const clearKey = 'zelen-cart-clear';

export function rememberCartClear(orderId: string) {
  try {
    sessionStorage.setItem(clearKey, orderId);
  } catch {
    useCartStore.getState().clear();
  }
}

export function ClearCartOnce({ orderId }: { orderId: string }) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(clearKey) !== orderId) return;
      sessionStorage.removeItem(clearKey);
    } catch {
      return;
    }
    useCartStore.getState().clear();
  }, [orderId]);

  return null;
}
