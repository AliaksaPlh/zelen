'use client';

import { m, type Variants } from 'motion/react';

const word = Array.from('zéleń'.normalize('NFC'));

const row: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
};

const letter: Variants = {
  hidden: { y: '100%' },
  shown: {
    y: '0%',
    transition: { type: 'spring', stiffness: 160, damping: 18 },
  },
};

// Decorative: the brand name is already in the logo link and the header.
export function FooterWordmark() {
  return (
    <m.p
      aria-hidden="true"
      className="font-display flex justify-center overflow-hidden text-[clamp(5rem,24vw,15rem)] leading-[0.85] font-semibold select-none"
      variants={row}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
    >
      {word.map((char, index) => (
        <m.span key={index} variants={letter} className="inline-block">
          <span className="from-brand-lime to-background/10 inline-block bg-linear-to-b bg-clip-text text-transparent transition-[translate] duration-300 ease-out motion-safe:hover:-translate-y-[0.08em]">
            {char}
          </span>
        </m.span>
      ))}
    </m.p>
  );
}
