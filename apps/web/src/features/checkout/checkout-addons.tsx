'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { fetchProducts, productKeys } from '@/api/products';
import { clipsPrintedMargin } from '@/features/catalog/postcard-frame';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { asLocale } from '@/shared/i18n/locales';
import { addProductToCart, useCartStore } from '@/stores/cart';
import type { Product } from '@/shared/schemas/product';

const replaceMs = 700;
const gap = '0.5rem';

export function CheckoutAddons({ className }: { className?: string }) {
  const t = useTranslations('addons');
  const common = useTranslations('common');
  const locale = asLocale(useLocale());
  const catalog = useQuery({
    queryKey: productKeys.list(locale),
    queryFn: () => fetchProducts(locale),
  });
  const items = useCartStore((state) => state.items);
  const queue = (catalog.data ?? [])
    .filter(
      (product) =>
        product.isAvailable &&
        !items.some((item) => item.productId === product.id),
    )
    .sort(compareSuggestions);
  const [leaving, setLeaving] = useState<{
    product: Product;
    index: number;
  } | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const slides = slidesWithLeaving(queue, leaving);
  const found = slides.findIndex((product) => product.id === activeId);
  const activeIndex = found === -1 ? 0 : found;
  const shown = slides[activeIndex];
  const atStart = activeIndex <= 0;
  const atEnd = slides.length === 0 || activeIndex >= slides.length - 1;

  useEffect(() => {
    if (!leaving) return;
    const timeout = window.setTimeout(() => setLeaving(null), replaceMs);
    return () => window.clearTimeout(timeout);
  }, [leaving]);

  function showSlide(product: Product | undefined) {
    if (!product || leaving) return;
    setActiveId(product.id);
  }

  function showNext() {
    showSlide(slides[activeIndex + 1]);
  }

  function showPrevious() {
    showSlide(slides[activeIndex - 1]);
  }

  function addShown() {
    if (!shown || leaving) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const neighbor = slides[activeIndex + 1] ?? slides[activeIndex - 1];
    if (!reduce) setLeaving({ product: shown, index: activeIndex });
    if (neighbor && neighbor.id !== shown.id) setActiveId(neighbor.id);
    addProductToCart(shown);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || leaving) return;
    drag.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    suppressClick.current = true;
    if (dx < 0) showNext();
    else showPrevious();
  }

  function onClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <section
      aria-label={t('label')}
      className={['flex min-w-0 flex-col gap-4', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">{t('title')}</h2>
        {slides.length > 1 ? (
          <div className="flex">
            <ArrowButton
              label={t('previous')}
              disabled={!!leaving || atStart}
              onClick={showPrevious}
            >
              ‹
            </ArrowButton>
            <ArrowButton
              label={t('next')}
              disabled={!!leaving || atEnd}
              onClick={showNext}
            >
              ›
            </ArrowButton>
          </div>
        ) : null}
      </div>
      {catalog.isPending ? (
        <p>{t('loading')}</p>
      ) : catalog.isError ? (
        <div className="flex flex-col items-start gap-3">
          <p>{t('error')}</p>
          <Button variant="secondary" onClick={() => void catalog.refetch()}>
            {common('retry')}
          </Button>
        </div>
      ) : slides.length === 0 ? (
        <p>{t('empty')}</p>
      ) : (
        <div
          className="grid min-w-0 touch-pan-y overflow-hidden px-[3.25rem]"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onClickCapture={onClickCapture}
        >
          {slides.map((product, slideIndex) => (
            <AddonCard
              key={product.id}
              product={product}
              active={slideIndex === activeIndex}
              leaving={leaving?.product.id === product.id}
              offset={slideIndex - activeIndex}
              onShow={() => showSlide(product)}
              onAdd={addShown}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function slidesWithLeaving(
  queue: Product[],
  leaving: { product: Product; index: number } | null,
) {
  if (!leaving) return queue;
  if (queue.some((product) => product.id === leaving.product.id)) return queue;
  const slides = [...queue];
  slides.splice(Math.min(leaving.index, slides.length), 0, leaving.product);
  return slides;
}

function compareSuggestions(left: Product, right: Product) {
  return suggestionRank(left) - suggestionRank(right);
}

function suggestionRank(product: Product) {
  if (product.category === 'postcard') return 0;
  if (product.category === 'gift') return 1;
  return 2;
}

function AddonCard({
  product,
  active,
  leaving,
  offset,
  onShow,
  onAdd,
}: {
  product: Product;
  active: boolean;
  leaving: boolean;
  offset: number;
  onShow: () => void;
  onAdd: () => void;
}) {
  const common = useTranslations('common');
  const image = product.images[0];

  return (
    <article
      className={[
        'col-start-1 row-start-1 flex w-full min-w-0 flex-col gap-3',
        'motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:ease-out',
        active ? 'z-10' : 'z-0 cursor-pointer',
      ].join(' ')}
      style={{
        transform: `translateX(calc(${offset} * (100% + ${gap})))`,
        opacity: leaving ? 0 : 1,
      }}
      onClick={() => {
        if (active || leaving) return;
        onShow();
      }}
    >
      <div className="bg-brand-purple/10 rounded-card relative aspect-square overflow-hidden">
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 64rem) 14rem, 70vw"
            className={[
              'pointer-events-none object-cover',
              clipsPrintedMargin(image.src) ? 'scale-[1.28]' : undefined,
            ]
              .filter(Boolean)
              .join(' ')}
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <h3
          className="font-display min-w-0 truncate text-lg leading-tight font-semibold"
          title={product.title}
        >
          {product.title}
        </h3>
        <Price kopecks={product.price} />
      </div>
      <Button
        className={
          active ? 'mt-auto w-full' : 'pointer-events-none mt-auto w-full'
        }
        disabled={!active || leaving}
        onClick={(event) => {
          event.stopPropagation();
          onAdd();
        }}
      >
        {common('addToCart')}
      </Button>
    </article>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="text-ink hover:text-brand-purple inline-flex size-11 items-center justify-center text-2xl leading-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
