'use client';

import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

// Features (incl. layout animations) load as a separate chunk after hydration.
// `strict` makes a stray `motion.*` import fail loudly: use `m.*` instead.
const loadFeatures = () =>
  import('@/components/providers/motion-features').then((mod) => mod.default);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
