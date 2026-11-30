import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  CheckoutFormValues,
  Fulfillment,
} from '@/shared/schemas/checkout';

export type { Fulfillment } from '@/shared/schemas/checkout';

export type CheckoutDraft = CheckoutFormValues;

type CheckoutState = CheckoutDraft & {
  patch: (draft: Partial<CheckoutDraft>) => void;
};

const emptyDraft: CheckoutDraft = {
  name: '',
  foreignPhone: false,
  phoneRegion: 'by',
  phone: '',
  fulfillment: 'courier',
  address: '',
  date: '',
  interval: '',
  gift: false,
  recipientName: '',
  recipientPhone: '',
  postcard: '',
  comment: '',
};

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      ...emptyDraft,
      patch: (draft) => set(draft),
    }),
    {
      name: 'zelen-checkout',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      version: 1,
      partialize: (state) => readCheckoutDraft(state),
      migrate: (persisted) => readCheckoutDraft(persisted),
    },
  ),
);

export function selectCheckoutDraft(state: CheckoutState): CheckoutDraft {
  return readCheckoutDraft(state);
}

function readCheckoutDraft(persisted: unknown): CheckoutDraft {
  const raw = isRecord(persisted) ? persisted : {};
  const fulfillment = raw.fulfillment;
  const nextFulfillment: Fulfillment =
    fulfillment === 'yandex' ||
    fulfillment === 'courier' ||
    fulfillment === 'pickup'
      ? fulfillment
      : 'courier';

  return {
    name: readString(raw.name),
    foreignPhone: raw.foreignPhone === true,
    phoneRegion: readString(raw.phoneRegion) || 'by',
    phone: readString(raw.phone),
    fulfillment: nextFulfillment,
    address: readString(raw.address),
    date: readString(raw.date),
    interval: readString(raw.interval),
    gift: raw.gift === true,
    recipientName: readString(raw.recipientName),
    recipientPhone: readString(raw.recipientPhone),
    postcard: readString(raw.postcard),
    comment: readString(raw.comment),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown) {
  return typeof value === 'string' ? value : '';
}
