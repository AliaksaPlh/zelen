import Link from 'next/link';
import { shop } from '@/shared/config/shop';

export function SiteFooter() {
  return (
    <footer className="border-brand-purple/20 mt-auto border-t">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-8 text-sm sm:px-6">
        <p>{shop.address}</p>
        <p>{shop.hours}</p>
        <p>
          <a href={shop.instagramUrl} rel="noreferrer" target="_blank">
            Instagram {shop.instagramHandle}
          </a>
        </p>
        <p>
          <Link href="/about">О магазине</Link>
        </p>
      </div>
    </footer>
  );
}
