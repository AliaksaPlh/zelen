'use client';

import Image from 'next/image';
import type { PointerEvent } from 'react';
import { clipsPrintedMargin } from '@/features/catalog/postcard-frame';
import type { ProductImage } from '@/shared/schemas/product';

// Zoom origin follows the pointer through CSS variables, not React state,
// so moving the mouse does not re-render.
function followPointer(event: PointerEvent<HTMLDivElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * 100;
  const y = ((event.clientY - box.top) / box.height) * 100;
  event.currentTarget.style.setProperty('--zoom-x', `${x}%`);
  event.currentTarget.style.setProperty('--zoom-y', `${y}%`);
}

export function ProductPhoto({
  image,
  priority,
}: {
  image: ProductImage;
  priority: boolean;
}) {
  return (
    <div
      onPointerMove={followPointer}
      className="group bg-brand-purple/10 rounded-card relative isolate aspect-[4/5] overflow-hidden pointer-fine:cursor-zoom-in"
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 480px, 100vw"
        className={[
          'photo-settle origin-[var(--zoom-x,50%)_var(--zoom-y,50%)] object-cover transition-[scale] duration-500 ease-out motion-safe:pointer-fine:group-hover:scale-[1.6]',
          clipsPrintedMargin(image.src) ? 'scale-[1.28]' : undefined,
        ]
          .filter(Boolean)
          .join(' ')}
      />
    </div>
  );
}
