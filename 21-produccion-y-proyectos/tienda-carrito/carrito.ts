import { NotFoundException } from '@nestjs/common';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  priceCents: integer('price_cents').notNull(),
  stock: integer('stock').notNull(),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
});

export const cartItems = sqliteTable(
  'cart_items',
  {
    userId: integer('user_id').notNull(),
    productId: integer('product_id').notNull(),
    quantity: integer('quantity').notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.productId] })],
);

export interface CartLine {
  productId: number;
  name: string;
  priceCents: number;
  quantity: number;
  // Can this line be bought right now? (the product is active and there is enough stock)
  available: boolean;
}

export class Carrito {
  constructor(private readonly db: Db) {}

  // Exercise: PUT /cart/items/:productId. Set the quantity of a product in the user's cart.
  // - Repeating the call with the same quantity changes nothing (idempotent): it does NOT
  //   add up, and it must not fail because the line already exists.
  // - An unknown or inactive product throws NotFoundException.
  // - Returns the whole cart, as ver() does.
  async poner(userId: number, productId: number, quantity: number): Promise<{ items: CartLine[]; totalCents: number }> {
    throw new Error('Pendiente: implementa poner()');
  }

  // The cart lines ordered by productId and the total in cents. The cart does not
  // reserve stock: each line only reports whether it could be bought now.
  async ver(userId: number): Promise<{ items: CartLine[]; totalCents: number }> {
    throw new Error('Pendiente: implementa ver()');
  }

  async quitar(userId: number, productId: number): Promise<void> {
    throw new Error('Pendiente: implementa quitar()');
  }
}
