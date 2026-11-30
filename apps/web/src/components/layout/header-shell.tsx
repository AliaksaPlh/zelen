'use client';

import { useMotionValueEvent, useScroll } from 'motion/react';
import { useState, type ReactNode } from 'react';

export function HeaderShell({ children }: { children: ReactNode }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8));

  return (
    <header
      data-scrolled={scrolled}
      className="group/header border-brand-purple/20 bg-background data-[scrolled=true]:bg-background/85 sticky top-0 z-40 border-b transition-[background-color,box-shadow] duration-300 data-[scrolled=true]:shadow-[0_10px_30px_-18px_rgb(92_34_67/0.45)] data-[scrolled=true]:backdrop-blur-md"
    >
      {children}
    </header>
  );
}
