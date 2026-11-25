'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

const links = [
  { href: '/', label: 'Главная' },
  { href: '/catalog', label: 'Каталог' },
  { href: '/delivery', label: 'Доставка и оплата' },
  { href: '/contacts', label: 'Контакты' },
] as const;

function isCurrent(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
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
          aria-label="Закрыть меню"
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
        <span className="sr-only">
          {open ? 'Закрыть меню' : 'Открыть меню'}
        </span>
        <MenuIcon open={open} />
      </button>
      <nav
        id={panelId}
        aria-label="Основное меню"
        className={
          open
            ? 'bg-background border-brand-purple/20 absolute inset-x-0 top-full z-50 flex flex-col gap-1 border-b px-4 py-3 md:static md:inset-auto md:z-auto md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0'
            : 'hidden md:flex md:flex-row md:items-center md:gap-1'
        }
      >
        {links.map((link) => {
          const current = isCurrent(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? 'page' : undefined}
              className={
                current
                  ? 'bg-brand-purple/10 text-brand-purple rounded-pill inline-flex min-h-11 items-center px-3 no-underline'
                  : 'text-ink hover:text-brand-purple rounded-pill inline-flex min-h-11 items-center px-3 no-underline'
              }
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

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
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}
