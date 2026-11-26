'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import type { CartItem } from '@/stores/cart';

export function CartLine({
  item,
  unavailable,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  item: CartItem;
  unavailable: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="border-brand-purple/15 flex gap-4 border-b pb-6">
      <div className="bg-brand-purple/10 rounded-card relative size-24 shrink-0 overflow-hidden">
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <Link
          href={`/catalog/${item.slug}`}
          className="font-display text-lg leading-tight font-semibold"
        >
          {item.title}
        </Link>
        <p>
          Цена <Price kopecks={item.price} />
        </p>
        <div className="flex items-center gap-2">
          <QuantityButton
            label="Уменьшить количество"
            disabled={item.quantity <= 1}
            onClick={onDecrease}
          >
            −
          </QuantityButton>
          <span className="min-w-6 text-center tabular-nums">
            {item.quantity}
          </span>
          <QuantityButton label="Увеличить количество" onClick={onIncrease}>
            +
          </QuantityButton>
        </div>
        <p>
          Сумма <Price kopecks={item.price * item.quantity} />
        </p>
        {unavailable ? <p>Сейчас нет в наличии.</p> : null}
        <Button variant="secondary" onClick={onRemove}>
          Удалить
        </Button>
      </div>
    </li>
  );
}

export function QuietClearButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-ink/55 hover:text-brand-purple decoration-ink/30 self-center text-sm underline underline-offset-4"
    >
      Очистить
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
