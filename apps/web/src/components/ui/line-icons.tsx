import type { ReactNode } from 'react';

type IconProps = { className?: string };

function LineIcon({
  className,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className ?? 'size-6'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function PinIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </LineIcon>
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </LineIcon>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </LineIcon>
  );
}

export function CourierIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <circle cx="5.5" cy="17" r="3.5" />
      <circle cx="18.5" cy="17" r="3.5" />
      <path d="M5.5 17 9 10h6.5l3 7" />
      <path d="M9 10l3 7" />
      <path d="M14 6h2.5l-1 4" />
      <path d="M7.5 7h3" />
    </LineIcon>
  );
}

export function ParcelIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" />
      <path d="M3.5 7.5 12 12l8.5-4.5" />
      <path d="M12 12v9" />
    </LineIcon>
  );
}

export function StoreIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <path d="M4.5 11v9h15v-9" />
      <path d="M3 10l2-6h14l2 6" />
      <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      <path d="M10 20v-5h4v5" />
    </LineIcon>
  );
}

export function CardIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 10h19" />
      <path d="M6 15h4" />
    </LineIcon>
  );
}

export function ReceiptIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6" />
      <path d="M9 12h6" />
    </LineIcon>
  );
}

export function CashIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 9.5v5" />
      <path d="M18 9.5v5" />
    </LineIcon>
  );
}

export function ArrowIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </LineIcon>
  );
}

export function BouquetIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <circle cx="12" cy="6.8" r="2.35" />
      <circle cx="16.6" cy="10.2" r="2.35" />
      <circle cx="14.8" cy="15.2" r="2.35" />
      <circle cx="9.2" cy="15.2" r="2.35" />
      <circle cx="7.4" cy="10.2" r="2.35" />
      <circle cx="12" cy="11.2" r="2.15" fill="currentColor" stroke="none" />
    </LineIcon>
  );
}

export function StarIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <path d="M12 3.2 14.4 8.6l5.9.5-4.5 3.9 1.4 5.7L12 15.9 6.8 18.7l1.4-5.7L3.7 9.1l5.9-.5z" />
    </LineIcon>
  );
}

export function PostcardIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9.5h18" />
      <path d="M7 13h5.5" />
      <path d="M7 16h3.5" />
      <circle cx="16.5" cy="14.5" r="1.7" />
    </LineIcon>
  );
}

export function GridIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </LineIcon>
  );
}

export function GiftIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v8.5h14V12" />
      <path d="M12 8v12.5" />
      <path d="M12 8C10.5 4.5 7 4.5 7 6.5S10 8 12 8z" />
      <path d="M12 8c1.5-3.5 5-3.5 5-1.5S14 8 12 8z" />
    </LineIcon>
  );
}

export function InfoIcon({ className }: IconProps) {
  return (
    <LineIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </LineIcon>
  );
}
