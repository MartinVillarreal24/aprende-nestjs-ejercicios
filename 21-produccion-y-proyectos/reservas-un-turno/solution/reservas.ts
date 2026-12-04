import { ConflictException } from '@nestjs/common';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const DDL = `
  CREATE TABLE bookings (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    resource_id integer NOT NULL,
    user_id integer NOT NULL,
    starts_at integer NOT NULL,
    ends_at integer NOT NULL,
    status text DEFAULT 'confirmed' NOT NULL
  );
  CREATE UNIQUE INDEX one_confirmed_per_slot ON bookings (resource_id, starts_at) WHERE status = 'confirmed';
`;

export const bookings = sqliteTable('bookings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  resourceId: integer('resource_id').notNull(),
  userId: integer('user_id').notNull(),
  startsAt: integer('starts_at').notNull(),
  endsAt: integer('ends_at').notNull(),
  status: text('status', { enum: ['confirmed', 'cancelled'] })
    .notNull()
    .default('confirmed'),
});

// Only the unique violation of the slot becomes a 409.
export async function reservar(db: Db, resourceId: number, userId: number, startsAt: number, endsAt: number) {
  try {
    const [booking] = await db.insert(bookings).values({ resourceId, userId, startsAt, endsAt }).returning();
    return booking;
  } catch (error) {
    const cause = (error as { cause?: { extendedCode?: string; message?: string } }).cause;
    if (cause?.extendedCode === 'SQLITE_CONSTRAINT_UNIQUE' && cause.message?.includes('bookings.resource_id')) {
      throw new ConflictException('Ese turno ya está reservado');
    }
    throw error;
  }
}
