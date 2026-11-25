import { Manrope, Unbounded } from 'next/font/google';

export const bodyFont = Manrope({
  subsets: ['cyrillic', 'latin', 'latin-ext'],
  variable: '--font-manrope',
  display: 'swap',
});

export const displayFont = Unbounded({
  subsets: ['cyrillic', 'latin', 'latin-ext'],
  variable: '--font-unbounded',
  display: 'swap',
});
