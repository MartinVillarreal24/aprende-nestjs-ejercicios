import { and, eq } from 'drizzle-orm';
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

export async function aplicarEvento(db: Db, evento: PaymentEvent): Promise<boolean> {
  const estado = evento.type === 'payment.succeeded' ? 'paid' : 'failed';
  const filas = await db
    .update(orders)
    .set({ status: estado })
    .where(
      and(
        eq(orders.paymentId, evento.paymentId),
        // Only a pending order moves.
        eq(orders.status, 'pending'),
        // A success must be for the full price; a failure carries no money to compare.
        evento.type === 'payment.succeeded' ? eq(orders.amountCents, evento.amountCents) : undefined,
      ),
    )
    .returning({ id: orders.id });
  return filas.length > 0;
}
