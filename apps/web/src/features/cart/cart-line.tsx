'use client';

import { m } from 'motion/react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { AnimatedPrice } from '@/components/ui/animated-price';
import { clipsPrintedMargin } from '@/features/catalog/postcard-frame';
import { Price } from '@/components/ui/price';
import { Link } from '@/i18n/navigation';
import type { CartItem } from '@/stores/cart';

export function withCatalogTitle(
  item: CartItem,
  products: { id: string; title: string }[] | undefined,
): CartItem {
  const title = products?.find(
    (product) => product.id === item.productId,
  )?.title;
  if (!title || title === item.title) return item;
  return { ...item, title };
}

export function CartLine({
  item,
  index,
  unavailable,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  item: CartItem;
  index: number;
  unavailable: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations('cart');
  const common = useTranslations('common');

  return (
    <m.li
      className="border-brand-purple/15 flex gap-4 border-b py-5 last:border-b-0"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay: index * 0.06 }}
    >
      <div className="bg-brand-purple/10 rounded-card relative size-24 shrink-0 overflow-hidden">
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="96px"
            className={[
              'object-cover',
              clipsPrintedMargin(item.image) ? 'scale-[1.28]' : undefined,
            ]
              .filter(Boolean)
              .join(' ')}
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/catalog/${item.slug}`}
            className="font-display text-lg leading-tight font-semibold"
          >
            {item.title}
          </Link>
          <AnimatedPrice
            kopecks={item.price * item.quantity}
            className="shrink-0 font-medium"
          />
        </div>
        <p className="text-ink/70 text-sm">
          {t('unitPrice')} <Price kopecks={item.price} />
        </p>
        {unavailable ? (
          <p className="text-sm font-medium">{t('unavailable')}</p>
        ) : null}
        <div className="mt-auto flex items-center gap-2">
          <QuantityButton
            label={t('decrease')}
            disabled={item.quantity <= 1}
            onClick={onDecrease}
          >
            −
          </QuantityButton>
          <RollingQuantity value={item.quantity} />
          <QuantityButton label={t('increase')} onClick={onIncrease}>
            +
          </QuantityButton>
          <button
            type="button"
            onClick={onRemove}
            className="text-ink/55 hover:text-brand-purple ml-auto text-sm underline underline-offset-4"
          >
            {common('remove')}
          </button>
        </div>
      </div>
    </m.li>
  );
}

export function QuietClearButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations('common');

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-ink/55 hover:text-brand-purple decoration-ink/30 w-fit text-sm underline underline-offset-4"
    >
      {t('clear')}
    </button>
  );
}

function QuantityButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`border-brand-purple text-brand-purple rounded-pill inline-flex size-11 items-center justify-center border text-xl ${disabled ? 'pointer-events-none opacity-50' : 'hover:text-brand-green'}`}
    >
      {children}
    </button>
  );
}

// The new digit slides in from the side the count moved towards.
function RollingQuantity({ value }: { value: number }) {
  const [shown, setShown] = useState({ value, direction: 0 });
  if (shown.value !== value) {
    setShown({ value, direction: value > shown.value ? 1 : -1 });
  }

  return (
    <span className="relative inline-flex h-7 min-w-6 items-center justify-center overflow-hidden tabular-nums">
      <m.span
        key={value}
        initial={
          shown.direction === 0
            ? false
            : { y: `${shown.direction * 100}%`, opacity: 0 }
        }
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        {value}
      </m.span>
    </span>
  );
}
