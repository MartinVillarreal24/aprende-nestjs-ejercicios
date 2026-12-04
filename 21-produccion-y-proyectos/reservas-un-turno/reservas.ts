import { ConflictException } from '@nestjs/common';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Exercise: the database, not the code, must guarantee that a resource has at most ONE
// confirmed booking per slot (two people can never get the same room at the same time).
// Add to DDL a UNIQUE INDEX named one_confirmed_per_slot on (resource_id, starts_at) that
// only applies to confirmed bookings: a cancelled booking must NOT block the slot.
// (SQLite has no "exclusion constraints" like PostgreSQL, but when every booking is a whole
// slot starting at a fixed time, a unique index on the start gives the same guarantee.)
export const DDL = `
  CREATE TABLE bookings (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    resource_id integer NOT NULL,
    user_id integer NOT NULL,
    starts_at integer NOT NULL,
    ends_at integer NOT NULL,
    status text DEFAULT 'confirmed' NOT NULL
  );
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

// Already written: only the unique violation of the slot becomes a 409.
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
