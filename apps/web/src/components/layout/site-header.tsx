import Image from 'next/image';
import Link from 'next/link';
import { SiteNav } from '@/components/layout/site-nav';

// Placeholder until the cart store exists.
const cartItemCount = 0;

export function SiteHeader() {
  return (
    <header className="border-brand-purple/20 bg-background sticky top-0 z-40 border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="text-brand-purple flex min-h-11 items-center gap-2 no-underline"
        >
          <Image
            src="/brand/logo.png"
            alt=""
            width={48}
            height={48}
            className="size-12"
          />
          <span className="font-display text-xl">zéleń</span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <SiteNav />
          <Link
            href="/cart"
            aria-label={`Корзина, ${cartItemCount} товаров`}
            className="text-ink hover:text-brand-purple relative inline-flex size-11 items-center justify-center no-underline"
          >
            <CartIcon />
            <span className="bg-brand-purple text-background rounded-pill absolute top-1 right-0 inline-flex h-4 min-w-4 items-center justify-center px-1 text-[0.65rem] leading-none">
              {cartItemCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function CartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 7h12l-1 13H7L6 7z" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
