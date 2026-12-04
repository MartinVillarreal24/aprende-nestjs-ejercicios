import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  amountCents: integer('amount_cents').notNull(),
  status: text('status', { enum: ['pending', 'paid', 'failed'] })
    .notNull()
    .default('pending'),
  paymentId: text('payment_id').unique(),
});

export interface PaymentEvent {
  type: 'payment.succeeded' | 'payment.failed';
  paymentId: string;
  amountCents: number;
}

// Exercise: what a payment webhook does to an order. The provider can repeat events, send them
// out of order, or send a wrong amount, so the order only moves along its allowed path:
//   pending -> paid      (payment.succeeded)
//   pending -> failed    (payment.failed)
// Everything else changes nothing and does NOT throw (the webhook still answers 200, so the
// provider stops retrying):
// - the order is already paid or failed (a "failed" after a "paid" never undoes the payment);
// - the paymentId matches no order;
// - the amount of a payment.succeeded is not the order's amount (never mark as paid an order
//   that was paid less than it costs).
// Return true when an order changed, false otherwise. Do it in ONE UPDATE with the rules
// in its WHERE clause.
export async function aplicarEvento(db: Db, evento: PaymentEvent): Promise<boolean> {
  throw new Error('Pendiente: implementa aplicarEvento()');
}
