import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['customer', 'staff'] })
    .notNull()
    .default('customer'),
});

export const resources = sqliteTable('resources', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  // An IANA name such as 'Europe/Madrid', never a fixed offset.
  timeZone: text('time_zone').notNull(),
  // Local opening and closing, in minutes since midnight (540 = 09:00).
  opensAtMinute: integer('opens_at_minute').notNull(),
  closesAtMinute: integer('closes_at_minute').notNull(),
  slotMinutes: integer('slot_minutes').notNull(),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
});

export const bookings = sqliteTable(
  'bookings',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    resourceId: integer('resource_id')
      .notNull()
      .references(() => resources.id),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id),
    // UTC instants in milliseconds. The slot is [startsAt, endsAt).
    startsAt: integer('starts_at').notNull(),
    endsAt: integer('ends_at').notNull(),
    status: text('status', { enum: ['confirmed', 'cancelled'] })
      .notNull()
      .default('confirmed'),
  },
  (table) => [
    // The database, not the code, guarantees one confirmed booking per slot.
    uniqueIndex('one_confirmed_per_slot')
      .on(table.resourceId, table.startsAt)
      .where(sql`${table.status} = 'confirmed'`),
  ],
);
