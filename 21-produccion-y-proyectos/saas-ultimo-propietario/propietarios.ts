import { ConflictException, NotFoundException } from '@nestjs/common';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const memberships = sqliteTable(
  'memberships',
  {
    orgId: integer('org_id').notNull(),
    userId: integer('user_id').notNull(),
    role: text('role', { enum: ['owner', 'admin', 'member'] }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.orgId, table.userId] })],
);

// Exercise: PATCH /orgs/:orgId/members/:userId. Change the role of a member.
// - Returns the updated membership.
// - A person who is not a member: NotFoundException.
// - An organization must always keep at least one owner: if the change would leave it
//   with none (the only owner steps down), throw ConflictException and change nothing.
//   Becoming owner, or changing a non-owner, is always fine; so is an owner stepping down
//   while another owner remains.
// - Decide it in ONE UPDATE statement whose WHERE clause counts the owners. Counting first
//   and updating later lets two owners who step down at the same time leave nobody in charge.
export async function cambiarRol(db: Db, orgId: number, userId: number, role: 'owner' | 'admin' | 'member') {
  throw new Error('Pendiente: implementa cambiarRol()');
}
