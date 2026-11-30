import type { CSSProperties } from 'react';

// Pairs with the `.rise-in` class in globals.css: `index` sets the stagger slot.
export function riseIn(index: number): CSSProperties {
  return { '--i': index } as CSSProperties;
}
