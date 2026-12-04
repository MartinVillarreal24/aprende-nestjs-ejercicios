import { BadRequestException, ConflictException } from '@nestjs/common';
import { and, eq, gte, sql } from 'drizzle-orm';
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

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  status: text('status').notNull().default('placed'),
  totalCents: integer('total_cents').notNull(),
});

export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').notNull(),
  productId: integer('product_id').notNull(),
  name: text('name').notNull(),
  unitPriceCents: integer('unit_price_cents').notNull(),
  quantity: integer('quantity').notNull(),
});

export interface Pedido {
  id: number;
  userId: number;
  status: string;
  totalCents: number;
  items: { productId: number; name: string; unitPriceCents: number; quantity: number }[];
}

export async function comprar(db: Db, userId: number): Promise<Pedido> {
  return db.transaction(async (tx) => {
    // Taking the cart out first: a double click finds it empty.
    const lines = await tx.delete(cartItems).where(eq(cartItems.userId, userId)).returning();
    if (lines.length === 0) throw new BadRequestException('El carrito está vacío');

    const items: { productId: number; name: string; unitPriceCents: number; quantity: number }[] = [];
    // The same order for everybody, so two carts that share products never wait for each other.
    for (const line of lines.sort((a, b) => a.productId - b.productId)) {
      const [product] = await tx
        .update(products)
        .set({ stock: sql`${products.stock} - ${line.quantity}` })
        .where(and(eq(products.id, line.productId), eq(products.active, true), gte(products.stock, line.quantity)))
        .returning();
      // Throwing inside the transaction undoes everything, the cart included.
      if (!product) throw new ConflictException(`No hay stock suficiente del producto ${line.productId}`);
      items.push({ productId: product.id, name: product.name, unitPriceCents: product.priceCents, quantity: line.quantity });
    }

    const totalCents = items.reduce((suma, i) => suma + i.unitPriceCents * i.quantity, 0);
    const [order] = await tx.insert(orders).values({ userId, totalCents }).returning();
    await tx.insert(orderItems).values(items.map((item) => ({ ...item, orderId: order.id })));
    return { ...order, items };
  });
}
