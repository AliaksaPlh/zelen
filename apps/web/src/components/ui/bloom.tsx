'use client';

import { m, useReducedMotion, useScroll, useTransform } from 'motion/react';

const cx = 120;
const cy = 110;

const rings = [
  {
    length: 92,
    width: 30,
    count: 8,
    offset: 0,
    delay: 0.35,
    className: 'fill-brand-purple/30',
  },
  {
    length: 70,
    width: 24,
    count: 8,
    offset: 22.5,
    delay: 0.6,
    className: 'fill-brand-purple/60',
  },
  {
    length: 44,
    width: 16,
    count: 6,
    offset: 0,
    delay: 0.9,
    className: 'fill-brand-purple',
  },
];

const leaves = [145, 215];

const loosePetals = [
  { x: 28, y: 64, angle: -35, duration: 6 },
  { x: 214, y: 40, angle: 25, duration: 7.5 },
  { x: 220, y: 176, angle: 70, duration: 6.8 },
];

// Petals grow out of the flower centre, so they scale from their base.
const fromBase = {
  transformBox: 'fill-box',
  originX: 0.5,
  originY: 1,
} as const;
const fromCentre = {
  transformBox: 'fill-box',
  originX: 0.5,
  originY: 0.5,
} as const;

function grow(delay: number) {
  return { type: 'spring', stiffness: 140, damping: 13, delay } as const;
}

function petalPath(length: number, width: number) {
  return [
    `M${cx} ${cy}`,
    `C${cx - width} ${cy - length * 0.3} ${cx - width * 0.9} ${cy - length * 0.8} ${cx} ${cy - length}`,
    `C${cx + width * 0.9} ${cy - length * 0.8} ${cx + width} ${cy - length * 0.3} ${cx} ${cy}`,
    'Z',
  ].join(' ');
}

export function Bloom({
  className,
  parallax = false,
}: {
  className?: string;
  parallax?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 80]);
  const rotate = useTransform(scrollY, [0, 500], [0, 18]);

  return (
    <m.div
      aria-hidden="true"
      className={['relative', className].filter(Boolean).join(' ')}
      style={parallax && !reduceMotion ? { y, rotate } : undefined}
    >
      <div className="absolute inset-0 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-brand-lime)_40%,transparent),transparent)]" />
      <svg viewBox="0 0 240 240" className="relative h-auto w-full">
        {leaves.map((angle, index) => (
          <g key={angle} transform={`rotate(${angle} ${cx} ${cy})`}>
            <m.path
              d={petalPath(108, 22)}
              className="fill-brand-green"
              style={fromBase}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={grow(0.15 + index * 0.1)}
            />
            <m.path
              d={`M${cx} ${cy - 60}L${cx} ${cy - 98}`}
              className="stroke-background/50"
              fill="none"
              strokeWidth={1.5}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
            />
          </g>
        ))}

        <m.g
          style={fromCentre}
          animate={{ rotate: [0, 5, 0, -5, 0] }}
          transition={{
            duration: 16,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: 1.6,
          }}
        >
          {rings.map((ring) =>
            Array.from({ length: ring.count }, (_, index) => {
              const angle = ring.offset + (360 / ring.count) * index;
              return (
                <g
                  key={`${ring.length}-${index}`}
                  transform={`rotate(${angle} ${cx} ${cy})`}
                >
                  <m.path
                    d={petalPath(ring.length, ring.width)}
                    className={ring.className}
                    style={fromBase}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={grow(ring.delay + index * 0.05)}
                  />
                </g>
              );
            }),
          )}
          <m.g
            style={fromCentre}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={grow(1.2)}
          >
            <circle
              cx={cx}
              cy={cy}
              r={14}
              className="fill-brand-lime stroke-brand-green"
              strokeWidth={2}
            />
            {[0, 72, 144, 216, 288].map((angle) => (
              <circle
                key={angle}
                cx={cx}
                cy={cy - 6}
                r={1.6}
                transform={`rotate(${angle} ${cx} ${cy})`}
                className="fill-brand-green"
              />
            ))}
          </m.g>
        </m.g>

        {loosePetals.map((petal, index) => (
          <g
            key={`${petal.x}-${petal.y}`}
            transform={`translate(${petal.x} ${petal.y}) rotate(${petal.angle})`}
          >
            <m.path
              d="M0 0C-7 -4 -7 -14 0 -20C7 -14 7 -4 0 0Z"
              className="fill-brand-purple/50"
              style={fromCentre}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, y: [0, -8, 0], rotate: [0, 12, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 1.4 + index * 0.2 },
                default: {
                  duration: petal.duration,
                  ease: 'easeInOut',
                  repeat: Infinity,
                  delay: 1.4 + index * 0.2,
                },
              }}
            />
          </g>
        ))}
      </svg>
    </m.div>
  );
}
