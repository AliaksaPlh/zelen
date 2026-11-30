import { z } from 'zod';

export const productCategorySchema = z.enum([
  'mono',
  'author',
  'gift',
  'postcard',
]);

export const priceRangeSchema = z.enum([
  'under-100',
  '100-150',
  '150-200',
  '200-250',
  '250-350',
  '350-plus',
]);

export const productImageSchema = z.strictObject({
  src: z.string().min(1),
  alt: z.string().min(1),
});

// Price is integer kopecks: 150 BYN is 15000. Do not mix in major units.
export const productSchema = z.strictObject({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.int().positive(),
  currency: z.literal('BYN'),
  category: productCategorySchema,
  priceRange: priceRangeSchema,
  images: z.array(productImageSchema),
  isAvailable: z.boolean(),
  composition: z.string().min(1).optional(),
});

export const productListSchema = z.array(productSchema);

export const productListFiltersSchema = z.strictObject({
  category: productCategorySchema.optional(),
  priceRange: priceRangeSchema.optional(),
});

export const productListResponseSchema = z.strictObject({
  data: productListSchema,
});

export const productResponseSchema = z.strictObject({
  data: productSchema,
});

export type ProductCategory = z.infer<typeof productCategorySchema>;
export type PriceRange = z.infer<typeof priceRangeSchema>;
export type ProductImage = z.infer<typeof productImageSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductList = z.infer<typeof productListSchema>;
export type ProductListFilters = z.infer<typeof productListFiltersSchema>;
