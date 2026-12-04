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

export async function procesar(db: Db, eventId: string, evento: PaymentEvent): Promise<'procesado' | 'duplicado'> {
  return db.transaction(async (tx) => {
    const [nuevo] = await tx.insert(processedEvents).values({ eventId, type: evento.type }).onConflictDoNothing().returning();
    if (!nuevo) return 'duplicado';
    // If this throws, the transaction rolls back and the event id is not kept.
    await aplicar(tx, evento);
    return 'procesado';
  });
}
