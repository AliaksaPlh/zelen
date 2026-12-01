'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, m, type Variants } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type ReactNode } from 'react';
import { useForm, useWatch, type UseFormRegisterReturn } from 'react-hook-form';
import { useShallow } from 'zustand/react/shallow';
import { rememberCartClear } from '@/features/checkout/clear-cart-once';
import { placeOrder, unlockOrderSubmit } from '@/features/checkout/place-order';
import { Bloom } from '@/components/ui/bloom';
import { Button } from '@/components/ui/button';
import {
  ArrowIcon,
  ClockIcon,
  GiftIcon,
  InfoIcon,
} from '@/components/ui/line-icons';
import { SectionHeading } from '@/components/ui/section-heading';
import { CheckoutAddons } from '@/features/checkout/checkout-addons';
import { CheckoutSummary } from '@/features/checkout/checkout-summary';
import { fulfillmentChoices } from '@/features/checkout/fulfillment-options';
import { orderErrorKey } from '@/features/checkout/order-error';
import { Link, useRouter } from '@/i18n/navigation';
import {
  checkoutFormSchema,
  deliveryIntervals,
  fulfillmentNeedsAddress,
  fulfillmentNeedsInterval,
  internationalPhoneSchema,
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
  'border-brand-purple/25 w-full min-h-12 rounded-xl border bg-white/70 px-4 py-2.5 transition-[border-color,background-color] duration-200 placeholder:text-ink/40 hover:border-brand-purple/50 focus:border-brand-purple focus:bg-white aria-invalid:border-brand-purple motion-safe:aria-invalid:animate-[field-shake_400ms_ease-in-out]';

const focusRing =
  'has-focus-visible:outline-brand-purple has-focus-visible:outline-2 has-focus-visible:outline-offset-2';

const contactFields = ['name', 'phone'] as const;
const receivingFields = ['fulfillment', 'address', 'date', 'interval'] as const;

const ease = [0.2, 0.8, 0.2, 1] as const;

const page: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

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
  const t = useTranslations('checkout');
  const errorsCopy = useTranslations('checkout.errors');
  const orderErrors = useTranslations('checkout.orderErrors');
  const fulfillmentCopy = useTranslations('fulfillment');
  const intervals = useTranslations('intervals');
  const shopCopy = useTranslations('shop');
  const patch = useCheckoutStore((state) => state.patch);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    unlockOrderSubmit();
  }, []);
  const {
    control,
    register,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    defaultValues: initial,
    resolver: zodResolver(checkoutFormSchema),
    shouldUnregister: false,
  });
  const values = useWatch({ control });
  const fulfillment = values.fulfillment ?? initial.fulfillment;
  const incomplete = incompleteFields(values);
  const busy = pending || isSubmitting;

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
      setSubmitError(orderErrors(orderErrorKey(result.error)));
      return;
    }
    rememberCartClear(result.order.id);
    router.push(`/order/${result.order.id}/thanks`);
  }

  function field(name: keyof CheckoutFormValues): UseFormRegisterReturn {
    const registration = register(name);
    return {
      ...registration,
      onBlur: async (event) => {
        await registration.onBlur(event);
        if (name !== 'phone' && name !== 'recipientPhone') return;
        if (name === 'recipientPhone' && !getValues('gift')) return;
        const parsed = internationalPhoneSchema.safeParse(event.target.value);
        if (parsed.success) clearErrors(name);
        else {
          setError(name, {
            type: 'custom',
            message: name === 'phone' ? 'phone' : 'recipientPhone',
          });
        }
      },
      onChange: async (event) => {
        await registration.onChange(event);
        patch(toDraft(getValues()));
      },
    };
  }

  return (
    <m.div
      className="flex w-full flex-col gap-8"
      variants={page}
      initial="hidden"
      animate="shown"
    >
      <m.div variants={rise} className="flex flex-col gap-3">
        <SectionHeading as="h1">{t('title')}</SectionHeading>
        <p className="max-w-xl">{t('lead')}</p>
      </m.div>
      <div className="grid w-full items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <m.form
          variants={page}
          className="order-1 flex min-w-0 flex-col gap-5 lg:col-start-1"
          noValidate
          onSubmit={handleSubmit(
            (values) => submitOrder(values),
            () => setSubmitError(null),
          )}
        >
          <StepCard
            index={1}
            title={t('contacts')}
            done={contactFields.every((name) => !incomplete.has(name))}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <TextControl
                id="checkout-name"
                label={t('name')}
                autoComplete="name"
                placeholder={t('namePlaceholder')}
                error={fieldError(errorsCopy, errors.name?.message)}
                registration={field('name')}
              />
              <TextControl
                id="checkout-phone"
                label={t('phone')}
                type="tel"
                autoComplete="tel"
                placeholder="+375 29 123-45-67"
                error={fieldError(errorsCopy, errors.phone?.message)}
                registration={field('phone')}
              />
            </div>
          </StepCard>

          <StepCard
            index={2}
            title={t('receiving')}
            done={receivingFields.every((name) => !incomplete.has(name))}
          >
            <fieldset
              className="flex flex-col gap-3"
              aria-describedby={
                errors.fulfillment ? 'checkout-fulfillment-error' : undefined
              }
            >
              <legend className="mb-3 font-medium">{t('method')}</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {fulfillmentChoices.map(({ value, Icon }) => {
                  const label = fulfillmentCopy(value);
                  const hint = fulfillmentHint(
                    value,
                    fulfillmentCopy,
                    shopCopy('address'),
                  );
                  const selected = fulfillment === value;
                  return (
                    <label
                      key={value}
                      className={`group/tile border-brand-purple/20 rounded-card hover:border-brand-purple/50 relative isolate flex cursor-pointer items-center gap-3 border bg-white/50 p-4 transition-[border-color,translate] duration-300 motion-safe:hover:-translate-y-0.5 sm:flex-col sm:items-start ${focusRing}`}
                    >
                      <input
                        type="radio"
                        value={value}
                        className="sr-only"
                        {...field('fulfillment')}
                      />
                      {selected ? (
                        <m.span
                          layoutId="fulfillment-tile"
                          aria-hidden="true"
                          className="bg-brand-purple/10 ring-brand-purple rounded-card absolute inset-0 -z-10 ring-2"
                          transition={{
                            type: 'spring',
                            stiffness: 400,
                            damping: 32,
                          }}
                        />
                      ) : null}
                      <span
                        className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,rotate] duration-300 ${
                          selected
                            ? 'bg-brand-purple text-background motion-safe:-rotate-8'
                            : 'bg-brand-lime/50 text-brand-green'
                        }`}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="flex flex-col gap-1">
                        <span className="leading-tight font-medium">
                          {label}
                        </span>
                        <span className="text-ink/70 text-sm">{hint}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="text-sm">
                {t('deliveryNote')}{' '}
                <Link href="/delivery">{t('deliveryLink')}</Link>.
              </p>
              {errors.fulfillment ? (
                <FieldError
                  id="checkout-fulfillment-error"
                  message={fieldError(errorsCopy, errors.fulfillment.message)}
                />
              ) : null}
            </fieldset>
            <Collapse show={fulfillmentNeedsAddress(fulfillment)}>
              <TextControl
                id="checkout-address"
                label={t('address')}
                autoComplete="street-address"
                placeholder={t('addressPlaceholder')}
                error={fieldError(errorsCopy, errors.address?.message)}
                registration={field('address')}
              />
            </Collapse>
            <TextControl
              id="checkout-date"
              label={t('date')}
              type="date"
              error={fieldError(errorsCopy, errors.date?.message)}
              registration={field('date')}
            />
            <Collapse show={fulfillmentNeedsInterval(fulfillment)}>
              <fieldset
                className="flex flex-col gap-3"
                aria-describedby={
                  errors.interval ? 'checkout-interval-error' : undefined
                }
              >
                <legend className="mb-3 font-medium">{t('interval')}</legend>
                <div className="flex flex-wrap gap-2">
                  {deliveryIntervals.map((value) => (
                    <label
                      key={value}
                      className={`border-brand-purple/30 rounded-pill hover:border-brand-purple has-checked:border-brand-purple has-checked:bg-brand-purple has-checked:text-background inline-flex min-h-11 cursor-pointer items-center gap-2 border bg-white/50 px-4 transition-[background-color,color,border-color] duration-200 ${focusRing}`}
                    >
                      <input
                        type="radio"
                        value={value}
                        className="sr-only"
                        {...field('interval')}
                      />
                      <ClockIcon className="size-4" />
                      {intervals(value)}
                    </label>
                  ))}
                </div>
                <p className="text-sm">{t('intervalNote')}</p>
                {errors.interval ? (
                  <FieldError
                    id="checkout-interval-error"
                    message={fieldError(errorsCopy, errors.interval.message)}
                  />
                ) : null}
              </fieldset>
            </Collapse>
          </StepCard>

          <StepCard index={3} title={t('giftTitle')} hint={t('giftHint')}>
            <label className="bg-brand-lime/25 rounded-card flex min-h-11 cursor-pointer items-center gap-4 px-4 py-3">
              <GiftIcon className="text-brand-green size-6 shrink-0" />
              <span className="flex flex-1 flex-col">
                <span className="font-medium">{t('gift')}</span>
                <span className="text-ink/70 text-sm">{t('giftHelp')}</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="peer sr-only"
                {...field('gift')}
              />
              <span
                aria-hidden="true"
                className="bg-brand-purple/25 peer-checked:bg-brand-purple peer-focus-visible:outline-brand-purple relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-checked:[&>span]:translate-x-5"
              >
                <span className="bg-background absolute top-1 left-1 size-5 rounded-full shadow-sm transition-[translate] duration-300" />
              </span>
            </label>
            <Collapse show={values.gift === true}>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextControl
                  id="checkout-recipient-name"
                  label={t('recipientName')}
                  autoComplete="name"
                  error={fieldError(errorsCopy, errors.recipientName?.message)}
                  registration={field('recipientName')}
                />
                <TextControl
                  id="checkout-recipient-phone"
                  label={t('recipientPhone')}
                  type="tel"
                  autoComplete="tel"
                  placeholder="+375 29 123-45-67"
                  error={fieldError(errorsCopy, errors.recipientPhone?.message)}
                  registration={field('recipientPhone')}
                />
              </div>
            </Collapse>
            <PostcardControl
              label={t('postcard')}
              placeholder={t('postcardPlaceholder')}
              error={fieldError(errorsCopy, errors.postcard?.message)}
              registration={field('postcard')}
            />
            <TextControl
              id="checkout-comment"
              label={t('comment')}
              multiline
              placeholder={t('commentPlaceholder')}
              error={fieldError(errorsCopy, errors.comment?.message)}
              registration={field('comment')}
            />
          </StepCard>

          <m.div
            variants={rise}
            className="bg-brand-purple/10 rounded-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-start gap-2 text-sm">
              <InfoIcon className="text-brand-purple mt-0.5 size-5 shrink-0" />
              {t('payLater')}
            </p>
            <Button
              type="submit"
              disabled={busy}
              className="group/submit min-h-12 shrink-0 gap-2 px-7"
            >
              {busy ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
                  />
                  {t('sending')}
                </>
              ) : (
                <>
                  {t('submit')}
                  <ArrowIcon className="size-5 transition-[translate] duration-300 motion-safe:group-hover/submit:translate-x-1" />
                </>
              )}
            </Button>
          </m.div>
          <AnimatePresence>
            {submitError ? (
              <m.p
                role="alert"
                className="border-brand-purple/40 rounded-card flex items-start gap-2 border bg-white/70 p-4"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <InfoIcon className="text-brand-purple mt-0.5 size-5 shrink-0" />
                {submitError}
              </m.p>
            ) : null}
          </AnimatePresence>
          <m.div variants={rise}>
            <Link
              href="/cart"
              className="group/back inline-flex min-h-11 items-center gap-2 no-underline"
            >
              <ArrowIcon className="size-4 rotate-180 transition-[translate] duration-300 motion-safe:group-hover/back:-translate-x-1" />
              {t('back')}
            </Link>
          </m.div>
        </m.form>
        <m.div
          variants={rise}
          className="order-2 flex min-w-0 flex-col gap-6 lg:sticky lg:top-24 lg:col-start-2 lg:self-start"
        >
          <CheckoutSummary className="order-2 lg:order-none" />
          <CheckoutAddons className="order-1 lg:order-none" />
        </m.div>
      </div>
    </m.div>
  );
}

const checkoutErrorCodes = [
  'name',
  'phone',
  'address',
  'date',
  'interval',
  'recipientName',
  'recipientPhone',
] as const;

type CheckoutErrorCode = (typeof checkoutErrorCodes)[number];

function fieldError(
  t: (key: CheckoutErrorCode) => string,
  message: string | undefined,
) {
  if (!message) return undefined;
  return (checkoutErrorCodes as readonly string[]).includes(message)
    ? t(message as CheckoutErrorCode)
    : message;
}

function fulfillmentHint(
  value: Fulfillment,
  t: (key: 'yandexHint' | 'courierHint') => string,
  address: string,
) {
  if (value === 'pickup') return address;
  return t(value === 'yandex' ? 'yandexHint' : 'courierHint');
}

function incompleteFields(values: Partial<CheckoutFormValues>) {
  const result = checkoutFormSchema.safeParse(values);
  if (result.success) return new Set<PropertyKey>();
  return new Set(result.error.issues.map((issue) => issue.path[0]));
}

function StepCard({
  index,
  title,
  hint,
  done = false,
  children,
}: {
  index: number;
  title: string;
  hint?: string;
  done?: boolean;
  children: ReactNode;
}) {
  const headingId = `checkout-step-${index}`;

  return (
    <m.section
      variants={rise}
      aria-labelledby={headingId}
      className="border-brand-purple/15 rounded-card flex flex-col gap-5 border bg-white/50 p-5 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`font-display inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
            done
              ? 'bg-brand-lime text-brand-green'
              : 'bg-brand-purple text-background'
          }`}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {done ? (
              <m.svg
                key="done"
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
              >
                <m.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                />
              </m.svg>
            ) : (
              <m.span
                key="index"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                {index}
              </m.span>
            )}
          </AnimatePresence>
        </span>
        <h2 id={headingId} className="font-display text-xl sm:text-2xl">
          {title}
        </h2>
        {hint ? (
          <span className="text-ink/60 ml-auto text-sm">{hint}</span>
        ) : null}
      </div>
      {children}
    </m.section>
  );
}

// Cancels the parent's gap-5 while collapsed, so revealing a field doesn't jump.
function Collapse({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <m.div
          className="-mt-5"
          initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
          animate={{
            height: 'auto',
            opacity: 1,
            transitionEnd: { overflow: 'visible' },
          }}
          exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
          transition={{ duration: 0.35, ease }}
        >
          <div className="pt-5">{children}</div>
        </m.div>
      ) : null}
    </AnimatePresence>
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
  placeholder,
}: {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  type?: 'text' | 'tel' | 'date';
  multiline?: boolean;
  autoComplete?: string;
  placeholder?: string;
}) {
  const invalid = error ? true : undefined;
  const describedBy = error ? `${id}-error` : undefined;

  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span className="font-medium">{label}</span>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          placeholder={placeholder}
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
          placeholder={placeholder}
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

function PostcardControl({
  label,
  placeholder,
  error,
  registration,
}: {
  label: string;
  placeholder: string;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  const id = 'checkout-postcard';

  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span className="font-medium">{label}</span>
      <span className="has-focus-visible:outline-brand-purple border-brand-purple/20 rounded-card relative block -rotate-[0.6deg] border bg-white/80 p-4 pr-20 shadow-[0_14px_30px_-22px_rgb(92_34_67/0.6)] transition-[rotate] duration-300 focus-within:rotate-0 has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
        <span
          aria-hidden="true"
          className="border-brand-purple/30 absolute top-3 right-3 grid size-14 place-items-center rounded-md border-2 border-dashed"
        >
          <Bloom className="w-11" />
        </span>
        <textarea
          id={id}
          rows={4}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="postcard-lines placeholder:text-ink/40 block w-full resize-none bg-transparent focus-visible:outline-none"
          {...registration}
        />
      </span>
      <FieldError id={`${id}-error`} message={error} />
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <m.p
      id={id}
      className="flex items-center gap-1.5 text-sm font-medium"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <InfoIcon className="text-brand-purple size-4 shrink-0" />
      {message}
    </m.p>
  );
}
