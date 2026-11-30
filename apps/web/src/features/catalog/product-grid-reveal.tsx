'use client';

import { m, type Variants } from 'motion/react';
import { ProductCard } from '@/features/catalog/product-card';
import type { Product } from '@/shared/schemas/product';

const list: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 32 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 18 },
  },
};

export function ProductGridReveal({ products }: { products: Product[] }) {
  return (
    <m.ul
      className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3"
      variants={list}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
    >
      {products.map((product) => (
        <m.li key={product.id} variants={item} className="min-w-0">
          <ProductCard product={product} headingLevel="h3" />
        </m.li>
      ))}
    </m.ul>
  );
}
