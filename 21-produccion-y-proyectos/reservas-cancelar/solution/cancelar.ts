import { ConflictException, NotFoundException } from '@nestjs/common';
import { and, eq, gt } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const bookings = sqliteTable('bookings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull(),
  startsAt: integer('starts_at').notNull(),
  status: text('status', { enum: ['confirmed', 'cancelled'] })
    .notNull()
    .default('confirmed'),
});

export const DIA = 24 * 60 * 60 * 1000;

export async function cancelar(db: Db, ahora: number, userId: number, id: number) {
  // Mine, still confirmed and more than 24 hours away: all in the WHERE clause.
  const [reserva] = await db
    .update(bookings)
    .set({ status: 'cancelled' })
    .where(and(eq(bookings.id, id), eq(bookings.userId, userId), eq(bookings.status, 'confirmed'), gt(bookings.startsAt, ahora + DIA)))
    .returning();
  if (reserva) return reserva;

  // Nothing matched: was it not mine, or mine but not cancellable?
  const [propia] = await db.select().from(bookings).where(and(eq(bookings.id, id), eq(bookings.userId, userId)));
  if (!propia) throw new NotFoundException('Reserva no encontrada');
  throw new ConflictException('No se puede cancelar: ya está cancelada o falta menos de un día');
}
