import { ConflictException, NotFoundException } from '@nestjs/common';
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

// Exercise: POST /tasks/:id/status with { from, to }. The client says which status it
// SAW (from) and which one it wants (to).
// - If the task still has status `from`, change it to `to` and return the updated task.
// - If the task exists but its status is no longer `from` (someone moved it meanwhile),
//   throw ConflictException and change nothing: the client must reload before deciding.
// - A task that does not exist: NotFoundException.
// - Do the check and the change in ONE UPDATE ... WHERE id = ? AND status = ? ... RETURNING.
export async function moverEstado(db: Db, id: number, from: Status, to: Status): Promise<typeof tasks.$inferSelect> {
  throw new Error('Pendiente: implementa moverEstado()');
}
