'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  useForm,
  type ChangeHandler,
  type UseFormRegisterReturn,
} from 'react-hook-form';
import { useShallow } from 'zustand/react/shallow';
import { rememberCartClear } from '@/features/checkout/clear-cart-once';
import { placeOrder, unlockOrderSubmit } from '@/features/checkout/place-order';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import { CheckoutAddons } from '@/features/checkout/checkout-addons';
import { CheckoutSummary } from '@/features/checkout/checkout-summary';
import { orderErrorMessage } from '@/features/checkout/order-error';
import {
  checkoutFormSchema,
  deliveryIntervalOptions,
  fulfillmentNeedsAddress,
  fulfillmentNeedsInterval,
  phoneRegionOptions,
  type CheckoutFormValues,
  type Fulfillment,
} from '@/shared/schemas/checkout';
import { useCartStore } from '@/stores/cart';
import {
  selectCheckoutDraft,
  useCheckoutStore,
  type CheckoutDraft,
} from '@/stores/checkout';

const fieldClass =
  'border-brand-purple/30 bg-background w-full min-h-11 rounded-xl border px-3 py-2 aria-invalid:border-brand-purple';

const fulfillmentOptions: { value: Fulfillment; label: string }[] = [
  { value: 'yandex', label: 'Яндекс доставка' },
  { value: 'courier', label: 'Курьерская доставка' },
  { value: 'pickup', label: 'Самовывоз (Гамарника 30)' },
];

export function CheckoutForm() {
  const router = useRouter();
  const cartReady = useStoreHydrated(useCartStore.persist);
  const checkoutReady = useStoreHydrated(useCheckoutStore.persist);
  const items = useCartStore((state) => state.items);
  const draft = useCheckoutStore(useShallow(selectCheckoutDraft));
  const ready = cartReady && checkoutReady;

  useEffect(() => {
    if (ready && items.length === 0) router.replace('/cart');
  }, [ready, items.length, router]);

  if (!ready || items.length === 0) return null;

  return <CheckoutFields initial={draft} />;
}

function CheckoutFields({ initial }: { initial: CheckoutDraft }) {
  const router = useRouter();
  const patch = useCheckoutStore((state) => state.patch);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fulfillment, setFulfillment] = useState(initial.fulfillment);

  useEffect(() => {
    unlockOrderSubmit();
  }, []);
  const [foreignPhone, setForeignPhone] = useState(initial.foreignPhone);
  const [gift, setGift] = useState(initial.gift);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    defaultValues: initial,
    resolver: zodResolver(checkoutFormSchema),
    shouldUnregister: false,
  });

  async function submitOrder(values: CheckoutFormValues) {
    setPending(true);
    setSubmitError(null);
    const items = useCartStore.getState().items.map((item) => ({
      id: item.productId,
      quantity: item.quantity,
    }));
    const result = await placeOrder(values, items);
    if (!result.ok) {
      if (result.ignored) return;
      setPending(false);
      setSubmitError(orderErrorMessage(result.error));
      return;
    }
    rememberCartClear(result.order.id);
    router.push(`/order/${result.order.id}/thanks`);
  }

  function field(
    name: keyof CheckoutFormValues,
    after?: (event: Parameters<ChangeHandler>[0]) => void,
  ): UseFormRegisterReturn {
    const registration = register(name);
    return {
      ...registration,
      onChange: async (event) => {
        await registration.onChange(event);
        after?.(event);
        patch(toDraft(getValues()));
      },
    };
  }

  return (
    <div className="flex w-full flex-col items-start gap-6">
      <SectionHeading as="h1">Оформление заказа</SectionHeading>
      <p className="max-w-xl">
        Заявка не списывает деньги. Оплата откроется после подтверждения заказа
        магазином.
      </p>
      <div className="grid w-full items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <form
          className="order-1 flex flex-col gap-5 lg:col-start-1"
          noValidate
          onSubmit={handleSubmit(
            (values) => submitOrder(values),
            () => setSubmitError(null),
          )}
        >
          <TextControl
            id="checkout-name"
            label="Имя заказчика"
            autoComplete="name"
            error={errors.name?.message}
            registration={field('name')}
          />
          <div className="flex flex-col gap-3">
            {!foreignPhone ? <p>Беларусь, +375</p> : null}
            <TextControl
              id="checkout-phone"
              label="Телефон"
              type="tel"
              autoComplete="tel"
              error={errors.phone?.message}
              registration={field('phone')}
            />
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                className="accent-brand-purple size-5"
                {...field('foreignPhone', (event) => {
                  const checked =
                    event.target instanceof HTMLInputElement &&
                    event.target.checked;
                  setForeignPhone(checked);
                  setValue('phoneRegion', checked ? '' : 'by', {
                    shouldValidate: false,
                  });
                })}
              />
              Номер не из Беларуси
            </label>
            {foreignPhone ? (
              <SelectControl
                id="checkout-phone-region"
                label="Страна номера"
                error={errors.phoneRegion?.message}
                registration={field('phoneRegion')}
              >
                <option value="">Выберите страну</option>
                {phoneRegionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectControl>
            ) : null}
          </div>
          <fieldset
            className="flex flex-col gap-3"
            aria-describedby={
              errors.fulfillment ? 'checkout-fulfillment-error' : undefined
            }
          >
            <legend>Способ получения</legend>
            {fulfillmentOptions.map((option) => (
              <label
                key={option.value}
                className="flex min-h-11 items-center gap-3"
              >
                <input
                  type="radio"
                  value={option.value}
                  className="accent-brand-purple size-5"
                  {...field('fulfillment', (event) => {
                    const value = event.target.value;
                    if (
                      value === 'yandex' ||
                      value === 'courier' ||
                      value === 'pickup'
                    ) {
                      setFulfillment(value);
                    }
                  })}
                />
                {option.label}
              </label>
            ))}
            <p className="text-sm">
              Со стоимостью доставки можно ознакомиться на странице{' '}
              <Link href="/delivery">Доставка и оплата</Link>.
            </p>
            {errors.fulfillment ? (
              <FieldError
                id="checkout-fulfillment-error"
                message={errors.fulfillment.message}
              />
            ) : null}
          </fieldset>
          {fulfillmentNeedsAddress(fulfillment) ? (
            <TextControl
              id="checkout-address"
              label="Адрес"
              autoComplete="street-address"
              error={errors.address?.message}
              registration={field('address')}
            />
          ) : null}
          <TextControl
            id="checkout-date"
            label="Дата"
            type="date"
            error={errors.date?.message}
            registration={field('date')}
          />
          {fulfillmentNeedsInterval(fulfillment) ? (
            <fieldset
              className="flex flex-col gap-3"
              aria-describedby={
                errors.interval ? 'checkout-interval-error' : undefined
              }
            >
              <legend>Желаемый интервал</legend>
              {deliveryIntervalOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-11 items-center gap-3"
                >
                  <input
                    type="radio"
                    value={option.value}
                    className="accent-brand-purple size-5"
                    {...field('interval')}
                  />
                  {option.label}
                </label>
              ))}
              <p className="text-sm">
                Доставка согласовывается при подтверждении заказа.
              </p>
              {errors.interval ? (
                <FieldError
                  id="checkout-interval-error"
                  message={errors.interval.message}
                />
              ) : null}
            </fieldset>
          ) : null}
          <div className="flex flex-col gap-3">
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                className="accent-brand-purple size-5"
                {...field('gift', (event) => {
                  setGift(
                    event.target instanceof HTMLInputElement &&
                      event.target.checked,
                  );
                })}
              />
              В подарок
            </label>
            {gift ? (
              <>
                <TextControl
                  id="checkout-recipient-name"
                  label="Имя получателя"
                  autoComplete="name"
                  error={errors.recipientName?.message}
                  registration={field('recipientName')}
                />
                <TextControl
                  id="checkout-recipient-phone"
                  label="Телефон получателя"
                  type="tel"
                  autoComplete="tel"
                  error={errors.recipientPhone?.message}
                  registration={field('recipientPhone')}
                />
              </>
            ) : null}
          </div>
          <TextControl
            id="checkout-postcard"
            label="Текст открытки"
            multiline
            error={errors.postcard?.message}
            registration={field('postcard')}
          />
          <TextControl
            id="checkout-comment"
            label="Комментарий"
            multiline
            error={errors.comment?.message}
            registration={field('comment')}
          />
          <Button type="submit" disabled={pending || isSubmitting}>
            {pending || isSubmitting ? 'Отправляем…' : 'Отправить заявку'}
          </Button>
          {submitError ? <p role="alert">{submitError}</p> : null}
          <Button href="/cart" variant="secondary">
            Вернуться в корзину
          </Button>
        </form>
        <div className="order-2 flex flex-col gap-6 lg:sticky lg:top-20 lg:col-start-2 lg:self-start">
          <CheckoutSummary className="order-2 lg:order-none" />
          <CheckoutAddons className="order-1 lg:order-none" />
        </div>
      </div>
    </div>
  );
}

function useStoreHydrated(persist: {
  hasHydrated: () => boolean;
  onFinishHydration: (callback: () => void) => () => void;
  rehydrate: () => Promise<void> | void;
}) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const finish = () => setHydrated(true);
    if (persist.hasHydrated()) finish();
    const unsubscribe = persist.onFinishHydration(finish);
    void persist.rehydrate();
    return unsubscribe;
  }, [persist]);

  return hydrated;
}

function toDraft(value: Partial<CheckoutFormValues>): CheckoutDraft {
  const fulfillment =
    value.fulfillment === 'yandex' ||
    value.fulfillment === 'courier' ||
    value.fulfillment === 'pickup'
      ? value.fulfillment
      : 'courier';

  return {
    name: value.name ?? '',
    foreignPhone: value.foreignPhone ?? false,
    phoneRegion: value.phoneRegion ?? 'by',
    phone: value.phone ?? '',
    fulfillment,
    address: value.address ?? '',
    date: value.date ?? '',
    interval: value.interval ?? '',
    gift: value.gift ?? false,
    recipientName: value.recipientName ?? '',
    recipientPhone: value.recipientPhone ?? '',
    postcard: value.postcard ?? '',
    comment: value.comment ?? '',
  };
}

function TextControl({
  id,
  label,
  error,
  registration,
  type = 'text',
  multiline = false,
  autoComplete,
}: {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  type?: 'text' | 'tel' | 'date';
  multiline?: boolean;
  autoComplete?: string;
}) {
  const invalid = error ? true : undefined;
  const describedBy = error ? `${id}-error` : undefined;

  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span>{label}</span>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={fieldClass}
          {...registration}
        />
      ) : (
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={fieldClass}
          {...registration}
        />
      )}
      <FieldError id={`${id}-error`} message={error} />
    </label>
  );
}

function SelectControl({
  id,
  label,
  error,
  registration,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  children: ReactNode;
}) {
  const invalid = error ? true : undefined;

  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        aria-invalid={invalid}
        aria-describedby={error ? `${id}-error` : undefined}
        className={fieldClass}
        {...registration}
      >
        {children}
      </select>
      <FieldError id={`${id}-error`} message={error} />
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm font-medium">
      {message}
    </p>
  );
}
