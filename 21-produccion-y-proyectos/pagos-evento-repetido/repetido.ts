import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { eq } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  status: text('status').notNull().default('pending'),
  paymentId: text('payment_id').notNull(),
});

// One row per webhook already handled; the primary key is the id the sender gave the event.
export const processedEvents = sqliteTable('processed_events', {
  eventId: text('event_id').primaryKey(),
  type: text('type').notNull(),
});

export interface PaymentEvent {
  type: string;
  paymentId: string;
}

// Already written: the effect of an event. It throws for a type it does not know.
export async function aplicar(tx: Pick<Db, 'update'>, evento: PaymentEvent) {
  if (evento.type !== 'payment.succeeded') throw new Error(`Evento no soportado: ${evento.type}`);
  await tx.update(orders).set({ status: 'paid' }).where(eq(orders.paymentId, evento.paymentId));
}

// Exercise: handle a webhook EXACTLY once, even if the provider sends it several times.
// - Record the event id in processedEvents and apply the event in the SAME transaction:
//   both happen or neither does. If aplicar() throws, the id must not stay recorded, so the
//   provider's retry can try again.
// - The first time: return 'procesado'. If the id was already recorded: do not apply
//   anything and return 'duplicado'.
// - Let the database decide with INSERT ... ON CONFLICT DO NOTHING RETURNING: checking with a
//   SELECT first lets two copies of the same event both think they are the first.
export async function procesar(db: Db, eventId: string, evento: PaymentEvent): Promise<'procesado' | 'duplicado'> {
  throw new Error('Pendiente: implementa procesar()');
}
