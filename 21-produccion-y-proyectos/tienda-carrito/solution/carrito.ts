import { NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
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

  async poner(userId: number, productId: number, quantity: number): Promise<{ items: CartLine[]; totalCents: number }> {
    const [product] = await this.db.select().from(products).where(eq(products.id, productId));
    if (!product || !product.active) throw new NotFoundException('Producto no encontrado');
    await this.db
      .insert(cartItems)
      .values({ userId, productId, quantity })
      .onConflictDoUpdate({ target: [cartItems.userId, cartItems.productId], set: { quantity } });
    return this.ver(userId);
  }

  async ver(userId: number): Promise<{ items: CartLine[]; totalCents: number }> {
    const rows = await this.db
      .select({
        productId: products.id,
        name: products.name,
        priceCents: products.priceCents,
        quantity: cartItems.quantity,
        stock: products.stock,
        active: products.active,
      })
      .from(cartItems)
      .innerJoin(products, eq(products.id, cartItems.productId))
      .where(eq(cartItems.userId, userId))
      .orderBy(cartItems.productId);
    const items = rows.map(({ stock, active, ...line }) => ({ ...line, available: active && stock >= line.quantity }));
    return { items, totalCents: items.reduce((suma, i) => suma + i.priceCents * i.quantity, 0) };
  }

  async quitar(userId: number, productId: number): Promise<void> {
    await this.db.delete(cartItems).where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));
  }
}
