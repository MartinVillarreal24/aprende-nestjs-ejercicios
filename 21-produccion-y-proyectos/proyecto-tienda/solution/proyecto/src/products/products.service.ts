import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Database } from '../db/database.js';
import { products } from '../db/schema.js';

const productFields = z.strictObject({
  name: z.string().trim().min(1),
  // Cents, always an integer: 1999 is 19.99. A decimal price is rejected.
  priceCents: z.number().int().positive(),
  stock: z.number().int().min(0),
});

// A new product starts with no stock unless told otherwise...
export const createProductSchema = productFields.extend({ stock: productFields.shape.stock.default(0) });
// ...but a default must never reach an update: it would reset the stock.
export const updateProductSchema = productFields.extend({ active: z.boolean() }).partial();
export type CreateProduct = z.infer<typeof createProductSchema>;
export type UpdateProduct = z.infer<typeof updateProductSchema>;

@Injectable()
export class ProductsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  list() {
    return this.db.select().from(products).where(eq(products.active, true)).orderBy(products.id);
  }

  async get(id: number) {
    const [product] = await this.db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.active, true)));
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async create(data: CreateProduct) {
    const [product] = await this.db.insert(products).values(data).returning();
    return product;
  }

  async update(id: number, data: UpdateProduct) {
    if (Object.keys(data).length > 0) {
      await this.db.update(products).set(data).where(eq(products.id, id));
    }
    const [product] = await this.db.select().from(products).where(eq(products.id, id));
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }
}
