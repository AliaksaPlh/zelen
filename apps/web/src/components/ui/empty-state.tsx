import type { ReactNode } from 'react';
import { Bloom } from '@/components/ui/bloom';

export function EmptyState({
  message,
  children,
}: {
  message: string;
  children?: ReactNode;
}) {
  return (
    <div className="mt-4 flex flex-col items-center gap-5 py-6 text-center">
      <Bloom className="w-28" />
      <p className="text-lg">{message}</p>
      {children ? (
        <div className="flex flex-col items-center gap-4">{children}</div>
      ) : null}
    </div>
  );
}
