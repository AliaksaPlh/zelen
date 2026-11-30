import { useTranslations } from 'next-intl';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { BackToTop } from '@/components/layout/back-to-top';
import { FooterWordmark } from '@/components/layout/footer-wordmark';
import { ClockIcon, InstagramIcon, PinIcon } from '@/components/ui/line-icons';
import { Wave } from '@/components/ui/wave';
import { OpenStatus } from '@/features/shop/open-status';
import { Link } from '@/i18n/navigation';
import { shop, shopMapUrl } from '@/shared/config/shop';

const footerLinks = [
  { href: '/catalog', label: 'catalog' },
  { href: '/delivery', label: 'delivery' },
  { href: '/cart', label: 'cart' },
] as const;

const linkClass =
  'text-background/80 hover:text-brand-lime bg-[linear-gradient(currentColor,currentColor)] bg-size-[0%_1px] bg-left-bottom bg-no-repeat no-underline transition-[color,background-size] duration-300 hover:bg-size-[100%_1px]';

export function SiteFooter() {
  const t = useTranslations('footer');
  const nav = useTranslations('nav');
  const shopCopy = useTranslations('shop');

  return (
    <footer className="[&_:focus-visible]:outline-brand-lime mt-auto">
      <div
        aria-hidden="true"
        className="relative hidden h-10 overflow-hidden md:block"
      >
        <Wave className="wave-drift-slow fill-ink/35 inset-y-0 h-full" />
        <Wave className="wave-drift fill-ink bottom-0 h-[calc(100%-0.375rem)]" />
      </div>

      <div className="bg-ink text-background">
        <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 pt-10 pb-4 sm:px-6 md:grid-cols-[1.3fr_1fr_1.3fr]">
          <div className="flex flex-col items-start gap-4">
            <Link
              href="/"
              className="group/logo text-background hover:text-brand-lime flex items-center gap-3 no-underline"
            >
              <Image
                src="/brand/logo.png"
                alt=""
                width={56}
                height={56}
                className="size-14 transition-[rotate] duration-300 motion-safe:group-hover/logo:-rotate-12"
              />
              <span className="font-display text-2xl">zéleń</span>
            </Link>
            <p className="text-background/75 max-w-xs text-sm">
              {t('blurb', { district: shopCopy('districtIn') })}
            </p>
          </div>

          <FooterColumn title={t('shop')}>
            <nav aria-label={t('links')}>
              <ul className="flex flex-col gap-2">
                {footerLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label === 'cart' ? t('cart') : nav(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </FooterColumn>

          <FooterColumn title={t('contacts')}>
            <address className="flex flex-col gap-3 not-italic">
              <a
                href={shopMapUrl()}
                rel="noreferrer"
                target="_blank"
                className="group/row text-background/80 hover:text-brand-lime flex items-start gap-3 no-underline"
              >
                <PinIcon className="text-brand-lime mt-0.5 size-5 shrink-0 transition-[translate] duration-300 motion-safe:group-hover/row:-translate-y-0.5" />
                {shopCopy('address')}
              </a>
              <div className="flex items-start gap-3">
                <ClockIcon className="text-brand-lime mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col gap-1">
                  <span className="text-background/80">{shop.hours}</span>
                  <OpenStatus tone="dark" />
                </div>
              </div>
              <a
                href={shop.instagramUrl}
                rel="noreferrer"
                target="_blank"
                className="group/row text-background/80 hover:text-brand-lime flex items-start gap-3 no-underline"
              >
                <InstagramIcon className="text-brand-lime mt-0.5 size-5 shrink-0 transition-[rotate] duration-300 motion-safe:group-hover/row:-rotate-12" />
                @{shop.instagramHandle}
              </a>
            </address>
          </FooterColumn>
        </div>

        <FooterWordmark />

        <div className="text-background/60 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 text-sm sm:px-6">
          <p>
            © {new Date().getFullYear()} zéleń · {shopCopy('address')}
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-brand-lime font-sans text-xs font-semibold tracking-[0.2em] uppercase">
        {title}
      </h2>
      {children}
    </div>
  );
}
