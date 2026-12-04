import { BadRequestException, ConflictException } from '@nestjs/common';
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

// Exercise: POST /orders. Turn the user's cart into an order, all or nothing.
// - Empty cart: throw BadRequestException (a second click on "buy" finds it empty).
// - Take the stock of every line and fail with ConflictException when a product is
//   inactive or has less stock than the line asks for. Nothing may stay half done:
//   on failure the stock, the cart and the orders table are exactly as before.
// - Check and take the stock in ONE UPDATE ... WHERE stock >= quantity. Reading first and
//   writing later is a race when several requests (or several servers sharing the
//   database) buy the last unit at the same time.
// - Create the order with the prices of the moment (copy name and unit price into
//   order_items) and empty the cart.
// - Return { id, userId, status: 'placed', totalCents, items: [{ productId, name, unitPriceCents, quantity }] }.
export async function comprar(db: Db, userId: number): Promise<Pedido> {
  throw new Error('Pendiente: implementa comprar()');
}
