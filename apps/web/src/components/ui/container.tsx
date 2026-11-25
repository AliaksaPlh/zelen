import type { ReactNode } from 'react';

const widthClass = {
  default: 'w-full',
  narrow: 'max-w-2xl',
} as const;

type ContainerProps = {
  children: ReactNode;
  className?: string;
  size?: keyof typeof widthClass;
};

export function Container({
  children,
  className,
  size = 'default',
}: ContainerProps) {
  return (
    <div className={[widthClass[size], className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}
