import { NotFoundException } from '@nestjs/common';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { createHash, randomBytes } from 'node:crypto';

export const invitations = sqliteTable('invitations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orgId: integer('org_id').notNull(),
  email: text('email').notNull(),
  role: text('role', { enum: ['admin', 'member'] }).notNull(),
  tokenHash: text('token_hash').notNull().unique(),
});

export const memberships = sqliteTable(
  'memberships',
  {
    orgId: integer('org_id').notNull(),
    userId: integer('user_id').notNull(),
    role: text('role', { enum: ['owner', 'admin', 'member'] }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.orgId, table.userId] })],
);

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

// Already written: stores only the hash of the token and returns the token itself,
// which the real project sends by email.
export async function invitar(db: Db, orgId: number, email: string, role: 'admin' | 'member') {
  const token = randomBytes(32).toString('base64url');
  await db.insert(invitations).values({ orgId, email, role, tokenHash: hashToken(token) });
  return token;
}

// Exercise: POST /invitations/accept. The signed-in user (userId, email) presents a token.
// - A valid token for THIS email is spent exactly once: it creates the membership
//   (orgId, userId, the invitation's role) and returns { orgId, role }.
// - Unknown token, token for another address, or token already spent: NotFoundException.
// - A token presented by the wrong person must NOT be spent: the right person can still use it.
// - Spend it by deleting the row (DELETE ... RETURNING). Reading first and deleting later
//   lets two simultaneous requests both pass. Creating the membership and spending the
//   token happen together or not at all.
export async function aceptar(db: Db, userId: number, email: string, token: string) {
  throw new Error('Pendiente: implementa aceptar()');
}
