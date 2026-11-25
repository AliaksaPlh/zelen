import type { ReactNode } from 'react';

const levelClass = {
  h1: 'text-brand-purple text-4xl sm:text-5xl',
  h2: 'text-2xl',
  h3: 'text-xl',
} as const;

type SectionHeadingProps = {
  as?: keyof typeof levelClass;
  children: ReactNode;
  className?: string;
  id?: string;
};

export function SectionHeading({
  as: Tag = 'h2',
  children,
  className,
  id,
}: SectionHeadingProps) {
  return (
    <Tag
      id={id}
      className={[levelClass[Tag], className].filter(Boolean).join(' ')}
    >
      {children}
    </Tag>
  );
}
