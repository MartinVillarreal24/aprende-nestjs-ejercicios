import { NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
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

export async function aceptar(db: Db, userId: number, email: string, token: string) {
  return db.transaction(async (tx) => {
    // The email is part of the WHERE: someone else's attempt matches nothing and spends nothing.
    const [invitacion] = await tx
      .delete(invitations)
      .where(and(eq(invitations.tokenHash, hashToken(token)), eq(invitations.email, email)))
      .returning();
    if (!invitacion) throw new NotFoundException('Invitación no válida');
    await tx.insert(memberships).values({ orgId: invitacion.orgId, userId, role: invitacion.role }).onConflictDoNothing();
    return { orgId: invitacion.orgId, role: invitacion.role };
  });
}
