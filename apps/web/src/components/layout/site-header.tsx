import Image from 'next/image';
import Link from 'next/link';
import { SiteNav } from '@/components/layout/site-nav';
import { CartLink } from '@/components/layout/cart-link';
import { HeartIcon } from '@/components/ui/heart-icon';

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
            href="/favorites"
            aria-label="Избранное"
            className="text-brand-purple hover:text-brand-purple inline-flex size-11 items-center justify-center no-underline"
          >
            <HeartIcon />
          </Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}
