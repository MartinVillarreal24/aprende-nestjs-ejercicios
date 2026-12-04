import { z } from 'zod';

// Exercise: the schemas of the product routes.
// - createProductSchema (POST /products): name (text, trimmed, not empty), priceCents (a
//   positive INTEGER: 1999 is 19.99, a decimal price is rejected), stock (integer >= 0,
//   0 when missing). Unknown keys are rejected.
// - updateProductSchema (PATCH /products/:id): the same fields plus `active` (boolean),
//   all optional. Careful: parsing { priceCents: 2000 } must return exactly
//   { priceCents: 2000 }. If it also returns stock: 0, the update would wipe the stock.
export const createProductSchema = z.strictObject({
  name: z.string().trim().min(1),
  priceCents: z.number().int().positive(),
  stock: z.number().int().min(0).default(0),
});

export const updateProductSchema = createProductSchema.extend({ active: z.boolean() }).partial();
