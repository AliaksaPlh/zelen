import type { Metadata } from 'next';
import { bodyFont, displayFont } from '@/app/fonts';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SkipLink } from '@/components/layout/skip-link';
import { MotionProvider } from '@/components/providers/motion-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'zéleń',
    template: '%s — zéleń',
  },
  description: 'Цветы и подарки, Минск',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="flex min-h-screen flex-col">
        <QueryProvider>
          <MotionProvider>
            <SkipLink />
            <SiteHeader />
            <main
              id="content"
              tabIndex={-1}
              className="py-section mx-auto w-full max-w-5xl flex-1 scroll-mt-24 px-4 sm:px-6"
            >
              {children}
            </main>
            <SiteFooter />
          </MotionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
