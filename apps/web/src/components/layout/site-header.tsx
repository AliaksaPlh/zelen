import Image from 'next/image';
import { CartLink } from '@/components/layout/cart-link';
import { FavoritesLink } from '@/components/layout/favorites-link';
import { HeaderShell } from '@/components/layout/header-shell';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { SiteNav } from '@/components/layout/site-nav';
import { Link } from '@/i18n/navigation';

export function SiteHeader() {
  return (
    <HeaderShell>
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group/logo text-brand-purple flex min-h-11 items-center gap-2 no-underline"
        >
          <Image
            src="/brand/logo.png"
            alt=""
            width={48}
            height={48}
            className="size-12 transition-[scale,rotate] duration-300 ease-out group-data-[scrolled=true]/header:scale-[0.85] motion-safe:group-hover/logo:-rotate-12"
          />
          <span className="font-display text-xl">zéleń</span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <SiteNav />
          <FavoritesLink />
          <CartLink />
          <LocaleSwitcher />
        </div>
      </div>
    </HeaderShell>
  );
}
