import { BadRequestException } from '@nestjs/common';
import { and, asc, eq, gt, or } from 'drizzle-orm';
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

export async function listar(db: Db, projectId: number, limit: number, cursor?: string): Promise<Page> {
  const despues = cursor ? decodificar(cursor) : undefined;
  const filas = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.projectId, projectId),
        despues
          ? or(gt(tasks.createdAt, despues.createdAt), and(eq(tasks.createdAt, despues.createdAt), gt(tasks.id, despues.id)))
          : undefined,
      ),
    )
    .orderBy(asc(tasks.createdAt), asc(tasks.id))
    .limit(limit + 1);
  const items = filas.slice(0, limit);
  const ultima = items.at(-1);
  return { items, nextCursor: filas.length > limit && ultima ? codificar(ultima) : null };
}

function codificar(tarea: Task) {
  return Buffer.from(`${tarea.createdAt}:${tarea.id}`).toString('base64url');
}

function decodificar(cursor: string) {
  const [createdAt, id] = Buffer.from(cursor, 'base64url').toString().split(':').map(Number);
  if (!Number.isInteger(createdAt) || !Number.isInteger(id)) throw new BadRequestException('Cursor no válido');
  return { createdAt, id };
}
