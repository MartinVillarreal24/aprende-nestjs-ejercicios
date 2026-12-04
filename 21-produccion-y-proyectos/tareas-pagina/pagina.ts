import { BadRequestException } from '@nestjs/common';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tasks = sqliteTable(
  'tasks',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    projectId: integer('project_id').notNull(),
    title: text('title').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [index('tasks_by_project').on(table.projectId, table.createdAt, table.id)],
);

export type Task = typeof tasks.$inferSelect;

export interface Page {
  items: Task[];
  // Opaque text to ask for the next page, or null on the last page.
  nextCursor: string | null;
}

// Exercise: GET /projects/:projectId/tasks?limit=2&cursor=...
// Keyset pagination: instead of "skip N rows" (OFFSET), the cursor says "the rows after this
// one". Order by createdAt and then id (two tasks can share the same createdAt, and the
// order must stay stable). The cursor encodes the createdAt and id of the last row returned
// (for example base64url of "createdAt:id"). Ask the database for limit + 1 rows to know
// whether there is a next page.
// - A cursor that cannot be decoded: BadRequestException.
export async function listar(db: Db, projectId: number, limit: number, cursor?: string): Promise<Page> {
  throw new Error('Pendiente: implementa listar()');
}
