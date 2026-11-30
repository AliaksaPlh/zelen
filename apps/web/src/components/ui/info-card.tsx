import type { CSSProperties, ReactNode } from 'react';

export function InfoCard({
  icon,
  title,
  children,
  className,
  style,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={[
        'group border-brand-purple/20 rounded-card hover:border-brand-purple/50 flex h-full flex-col gap-3 border bg-white/50 p-5 transition-[translate,box-shadow,border-color] duration-300 ease-out hover:shadow-[0_18px_36px_-20px_rgb(92_34_67/0.5)] motion-safe:hover:-translate-y-1',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="bg-brand-purple/10 text-brand-purple group-hover:bg-brand-purple group-hover:text-background inline-flex size-12 items-center justify-center rounded-full transition-[background-color,color,rotate,scale] duration-300 ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-8">
        {icon}
      </span>
      <h2 className="font-display text-lg leading-tight">{title}</h2>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}
