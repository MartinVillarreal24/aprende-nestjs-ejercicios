import { z } from 'zod';

const productFields = z.strictObject({
  name: z.string().trim().min(1),
  priceCents: z.number().int().positive(),
  stock: z.number().int().min(0),
});

// A new product starts with no stock unless told otherwise...
export const createProductSchema = productFields.extend({ stock: productFields.shape.stock.default(0) });

// ...but a default must never reach an update: it would reset the stock.
export const updateProductSchema = productFields.extend({ active: z.boolean() }).partial();
