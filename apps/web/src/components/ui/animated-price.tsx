'use client';

import { m, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useLocale } from 'next-intl';
import { useEffect } from 'react';
import { formatPrice } from '@/components/ui/price';
import { asLocale } from '@/shared/i18n/locales';

// Rolls to the new sum when it changes. useSpring ignores MotionConfig's
// reducedMotion, so it jumps explicitly when the user asked for less motion.
export function AnimatedPrice({
  kopecks,
  className,
}: {
  kopecks: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const locale = asLocale(useLocale());
  const value = useSpring(kopecks, { stiffness: 120, damping: 20 });
  const text = useTransform(value, (current) =>
    formatPrice(Math.round(current), locale),
  );

  useEffect(() => {
    if (reduceMotion) value.jump(kopecks);
    else value.set(kopecks);
  }, [kopecks, reduceMotion, value]);

  return <m.span className={`tabular-nums ${className ?? ''}`}>{text}</m.span>;
}
