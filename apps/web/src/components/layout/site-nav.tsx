'use client';

import { m } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';

const links = [
  { href: '/', label: 'home' },
  { href: '/catalog', label: 'catalog' },
  { href: '/delivery', label: 'delivery' },
  { href: '/contacts', label: 'contacts' },
] as const;

function isCurrent(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const open = openPath === pathname;
  const currentHref = links.find((link) =>
    isCurrent(pathname, link.href),
  )?.href;
  const pillHref = hovered ?? currentHref;
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setOpenPath(null);
    buttonRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;

    const media = window.matchMedia('(min-width: 48rem)');
    if (media.matches) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpenPath(null);
      buttonRef.current?.focus();
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      {open ? (
        <button
          type="button"
          className="bg-ink/30 absolute inset-x-0 top-full z-30 h-dvh md:hidden"
          aria-label={t('closeMenu')}
          onClick={closeMenu}
        />
      ) : null}
      <button
        ref={buttonRef}
        type="button"
        className="text-ink relative z-50 inline-flex size-11 items-center justify-center md:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpenPath(open ? null : pathname)}
      >
        <span className="sr-only">{open ? t('closeMenu') : t('openMenu')}</span>
        <MenuIcon open={open} />
      </button>
      <nav
        id={panelId}
        aria-label={t('menu')}
        onMouseLeave={() => setHovered(null)}
        className={
          open
            ? 'menu-drop bg-background border-brand-purple/20 absolute inset-x-0 top-full z-50 flex flex-col gap-1 border-b px-4 py-3 md:static md:inset-auto md:z-auto md:flex md:[animation:none] md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0'
            : 'hidden md:flex md:flex-row md:items-center md:gap-1'
        }
      >
        {links.map((link) => {
          const current = link.href === currentHref;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? 'page' : undefined}
              onMouseEnter={() => setHovered(link.href)}
              onFocus={() => setHovered(link.href)}
              onBlur={() => setHovered(null)}
              className={[
                'rounded-pill relative isolate inline-flex min-h-11 items-center px-3 no-underline',
                current
                  ? 'text-brand-purple'
                  : 'text-ink hover:text-brand-purple',
              ].join(' ')}
            >
              {link.href === pillHref ? (
                <m.span
                  layoutId="nav-pill"
                  aria-hidden="true"
                  className={[
                    'rounded-pill absolute inset-0 -z-10',
                    current ? 'bg-brand-purple/10' : 'bg-brand-purple/5',
                  ].join(' ')}
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              ) : null}
              {t(link.label)}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

const menuLineClass =
  'origin-center transition-[translate,rotate,scale,opacity] duration-300 ease-out [transform-box:fill-box]';

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      <path
        d="M4 7h16"
        className={`${menuLineClass} ${open ? 'translate-y-[5px] rotate-45' : ''}`}
      />
      <path
        d="M4 12h16"
        className={`${menuLineClass} ${open ? 'scale-x-0 opacity-0' : ''}`}
      />
      <path
        d="M4 17h16"
        className={`${menuLineClass} ${open ? '-translate-y-[5px] -rotate-45' : ''}`}
      />
    </svg>
  );
}
