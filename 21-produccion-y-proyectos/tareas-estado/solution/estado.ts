import { ConflictException, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';

type Db = LibSQLDatabase<Record<string, unknown>>;
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export type Status = 'todo' | 'in_progress' | 'done';

export const tasks = sqliteTable('tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  status: text('status', { enum: ['todo', 'in_progress', 'done'] })
    .notNull()
    .default('todo'),
});

export async function moverEstado(db: Db, id: number, from: Status, to: Status): Promise<typeof tasks.$inferSelect> {
  // The WHERE clause is the check: it only matches while the task is still as the client saw it.
  const [tarea] = await db
    .update(tasks)
    .set({ status: to })
    .where(and(eq(tasks.id, id), eq(tasks.status, from)))
    .returning();
  if (tarea) return tarea;

  const [existe] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!existe) throw new NotFoundException('Tarea no encontrada');
  throw new ConflictException('La tarea cambió mientras la mirabas: vuelve a cargarla');
}
