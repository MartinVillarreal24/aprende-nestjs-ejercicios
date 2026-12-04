import { ConflictException, NotFoundException } from '@nestjs/common';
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

// Exercise: POST /bookings/:id/cancel. `ahora` is the current time in milliseconds
// (it comes from a Clock provider so tests can move it).
// - It cancels only a booking that is the user's own, still confirmed, and that starts MORE
//   than 24 hours after `ahora`. Return the updated booking.
// - Someone else's booking or one that does not exist: NotFoundException (do not reveal it exists).
// - Mine, but already cancelled or too close in time: ConflictException.
// - Do the checks and the change in ONE UPDATE ... WHERE ... RETURNING.
export async function cancelar(db: Db, ahora: number, userId: number, id: number) {
  throw new Error('Pendiente: implementa cancelar()');
}
