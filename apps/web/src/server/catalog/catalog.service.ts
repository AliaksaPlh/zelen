import { existsSync } from 'node:fs';
import path from 'node:path';
import productsJson from '@/server/catalog/data/products.json';
import { priceRangeBounds } from '@/shared/schemas/catalog-filters';
import {
  productListFiltersSchema,
  productListSchema,
  type Product,
  type ProductListFilters,
} from '@/shared/schemas/product';

export type { ProductListFilters };

function loadProducts(): Product[] {
  const products = productListSchema.parse(productsJson);
  const slugs = new Set<string>();
  const ids = new Set<string>();

  for (const product of products) {
    if (slugs.has(product.slug)) {
      throw new Error(`Duplicate product slug: ${product.slug}`);
    }
    slugs.add(product.slug);
    if (ids.has(product.id)) {
      throw new Error(`Duplicate product id: ${product.id}`);
    }
    ids.add(product.id);

    const bounds = priceRangeBounds[product.priceRange];
    if (!bounds) {
      throw new Error(`Unknown price range: ${product.priceRange}`);
    }
    const withinRange =
      product.price >= bounds.minKopecks &&
      (bounds.maxKopecks === null || product.price < bounds.maxKopecks);
    if (!withinRange) {
      throw new Error(
        `Price ${product.price} is outside ${product.priceRange} for ${product.slug}`,
      );
    }

    for (const image of product.images) {
      if (!image.src.startsWith('/catalog/')) {
        throw new Error(`Product image must live in /catalog/: ${image.src}`);
      }
      const filePath = path.join(
        process.cwd(),
        'public',
        image.src.replace(/^\//, ''),
      );
      if (!existsSync(filePath)) {
        throw new Error(`Missing product image: ${image.src}`);
      }
    }
  }

  return products;
}

const products = loadProducts();

export function listProducts(filters?: ProductListFilters): Product[] {
  const parsed = productListFiltersSchema.parse(filters ?? {});

  return products.filter((product) => {
    if (parsed.category !== undefined && product.category !== parsed.category) {
      return false;
    }
    if (
      parsed.priceRange !== undefined &&
      product.priceRange !== parsed.priceRange
    ) {
      return false;
    }
    return true;
  });
}

export function getProductBySlug(slug: string): Product | null {
  return products.find((product) => product.slug === slug) ?? null;
}

export function getProductById(id: string): Product | null {
  return products.find((product) => product.id === id) ?? null;
}
