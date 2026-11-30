import { existsSync } from 'node:fs';
import path from 'node:path';
import { englishCatalog } from '@/server/catalog/data/products.en';
import productsJson from '@/server/catalog/data/products.json';
import { defaultLocale, type Locale } from '@/shared/i18n/locales';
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

    const copy = englishCatalog[product.slug];
    if (!copy) {
      throw new Error(`Missing English copy: ${product.slug}`);
    }
    if (copy.alts.length !== product.images.length) {
      throw new Error(`English alt count mismatch: ${product.slug}`);
    }
    const hasComposition = product.composition !== undefined;
    const hasEnglishComposition = copy.composition !== undefined;
    if (hasComposition !== hasEnglishComposition) {
      throw new Error(`English composition mismatch: ${product.slug}`);
    }
  }

  const known = new Set(products.map((product) => product.slug));
  for (const slug of Object.keys(englishCatalog)) {
    if (!known.has(slug)) {
      throw new Error(`English copy for unknown product: ${slug}`);
    }
  }

  return products;
}

function present(product: Product, locale: Locale): Product {
  if (locale === defaultLocale) return product;
  const copy = englishCatalog[product.slug];
  if (!copy) return product;
  return {
    ...product,
    title: copy.title,
    description: copy.description,
    ...(copy.composition ? { composition: copy.composition } : {}),
    images: product.images.map((image, index) => ({
      ...image,
      alt: copy.alts[index] ?? image.alt,
    })),
  };
}

const products = loadProducts();

export function listProducts(
  filters?: ProductListFilters,
  locale: Locale = defaultLocale,
): Product[] {
  const parsed = productListFiltersSchema.parse(filters ?? {});

  return products
    .filter((product) => {
      if (
        parsed.category !== undefined &&
        product.category !== parsed.category
      ) {
        return false;
      }
      if (
        parsed.priceRange !== undefined &&
        product.priceRange !== parsed.priceRange
      ) {
        return false;
      }
      return true;
    })
    .map((product) => present(product, locale));
}

export function getProductBySlug(
  slug: string,
  locale: Locale = defaultLocale,
): Product | null {
  const product = products.find((item) => item.slug === slug);
  return product ? present(product, locale) : null;
}

export function getProductById(
  id: string,
  locale: Locale = defaultLocale,
): Product | null {
  const product = products.find((item) => item.id === id);
  return product ? present(product, locale) : null;
}
