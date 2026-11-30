'use client';

import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { shop } from '@/shared/config/shop';

// shop.hours stays the single source: "9:00–21:00".
const hoursMatch = /^(\d{1,2}):(\d{2})–(\d{1,2}):(\d{2})$/.exec(shop.hours);

const minskClock = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Minsk',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

function toMinutes(hours: string | undefined, minutes: string | undefined) {
  return Number(hours) * 60 + Number(minutes);
}

function minskMinutesNow() {
  const parts = minskClock.formatToParts(new Date());
  const part = (type: 'hour' | 'minute') =>
    parts.find((item) => item.type === type)?.value;
  return toMinutes(part('hour'), part('minute'));
}

function isOpenNow() {
  if (!hoursMatch) return false;
  const now = minskMinutesNow();
  const opens = toMinutes(hoursMatch[1], hoursMatch[2]);
  const closes = toMinutes(hoursMatch[3], hoursMatch[4]);
  return now >= opens && now < closes;
}

function subscribeToMinute(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
}

const toneClass = {
  light: {
    open: 'text-brand-green',
    closed: 'text-ink/70',
    openDot: 'bg-brand-green',
    closedDot: 'bg-ink/40',
  },
  dark: {
    open: 'text-brand-lime',
    closed: 'text-background/70',
    openDot: 'bg-brand-lime',
    closedDot: 'bg-background/40',
  },
} as const;

export function OpenStatus({
  tone = 'light',
}: {
  tone?: keyof typeof toneClass;
}) {
  const t = useTranslations('shop');
  const open = useSyncExternalStore(subscribeToMinute, isOpenNow, () => null);
  if (!hoursMatch) return null;

  const [, openHour, openMinute, closeHour, closeMinute] = hoursMatch;
  const colors = toneClass[tone];

  return (
    <p
      className={[
        'flex min-h-6 items-center gap-2 text-sm font-medium transition-opacity duration-500',
        open === null ? 'opacity-0' : 'opacity-100',
        open ? colors.open : colors.closed,
      ].join(' ')}
    >
      <span aria-hidden="true" className="relative inline-flex size-2.5">
        {open ? (
          <span
            className={`${colors.openDot} absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping`}
          />
        ) : null}
        <span
          className={`relative inline-flex size-2.5 rounded-full ${open ? colors.openDot : colors.closedDot}`}
        />
      </span>
      {open
        ? t('openUntil', { time: `${closeHour}:${closeMinute}` })
        : t('closedUntil', { time: `${openHour}:${openMinute}` })}
    </p>
  );
}
