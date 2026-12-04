import { ConflictException, NotFoundException } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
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

export async function cambiarRol(db: Db, orgId: number, userId: number, role: 'owner' | 'admin' | 'member') {
  // One statement decides: an owner only changes while another owner remains.
  const propietarios = sql`(SELECT count(*) FROM memberships WHERE org_id = ${orgId} AND role = 'owner')`;
  const [fila] = await db
    .update(memberships)
    .set({ role })
    .where(
      and(
        eq(memberships.orgId, orgId),
        eq(memberships.userId, userId),
        sql`NOT (${memberships.role} = 'owner' AND ${propietarios} <= 1)`,
      ),
    )
    .returning();
  if (fila) return fila;

  // It matched nothing: either the person is not a member or the guard stopped it.
  const [existe] = await db.select().from(memberships).where(and(eq(memberships.orgId, orgId), eq(memberships.userId, userId)));
  if (!existe) throw new NotFoundException('Esa persona no es miembro');
  throw new ConflictException('La organización necesita al menos un propietario');
}
