import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Product } from '@/shared/schemas/product';

// Price is integer kopecks, same unit as the catalog.
export type CartItem = {
  productId: string;
  slug: string;
  title: string;
  price: number;
  image?: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const current = state.items.find(
            (line) => line.productId === item.productId,
          );
          if (!current) {
            return { items: [...state.items, { ...item, quantity: 1 }] };
          }
          return {
            items: state.items.map((line) =>
              line.productId === item.productId
                ? { ...line, quantity: line.quantity + 1 }
                : line,
            ),
          };
        }),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((line) => line.productId !== productId),
        })),
      setQuantity: (productId, quantity) =>
        set((state) => {
          if (!Number.isInteger(quantity) || quantity < 1) return state;
          return {
            items: state.items.map((line) =>
              line.productId === productId ? { ...line, quantity } : line,
            ),
          };
        }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'zelen-cart',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function selectTotalQuantity(state: CartState): number {
  return state.items.reduce((sum, line) => sum + line.quantity, 0);
}

export function selectTotalAmount(state: CartState): number {
  return state.items.reduce((sum, line) => sum + line.price * line.quantity, 0);
}

export function addProductToCart(product: Product) {
  if (!product.isAvailable) return;
  const image = product.images[0]?.src;
  useCartStore.getState().addItem({
    productId: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price,
    ...(image ? { image } : {}),
  });
}
