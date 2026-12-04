import { count, desc, eq, like } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titulo: text('titulo').notNull(),
  hecha: integer('hecha', { mode: 'boolean' }).notNull().default(false),
});

export type Tarea = typeof tareas.$inferSelect;

// Exercise: the tasks that are not done yet, ordered by id.
export async function pendientes(db: LibSQLDatabase<Record<string, unknown>>): Promise<Tarea[]> {
  return db.select().from(tareas).where(eq(tareas.hecha, false)).orderBy(tareas.id);
}

// Exercise: the tasks whose title contains the text (ignoring case), by id.
// Hint: SQLite compares with LIKE ignoring case.
export async function buscar(db: LibSQLDatabase<Record<string, unknown>>, texto: string): Promise<Tarea[]> {
  return db
    .select()
    .from(tareas)
    .where(like(tareas.titulo, `%${texto}%`))
    .orderBy(tareas.id);
}

// Exercise: the `cuantas` most recent tasks (highest id first).
export async function ultimas(db: LibSQLDatabase<Record<string, unknown>>, cuantas: number): Promise<Tarea[]> {
  return db.select().from(tareas).orderBy(desc(tareas.id)).limit(cuantas);
}

// Exercise: how many tasks are done.
export async function contarHechas(db: LibSQLDatabase<Record<string, unknown>>): Promise<number> {
  const [fila] = await db
    .select({ total: count() })
    .from(tareas)
    .where(eq(tareas.hecha, true));
  return fila.total;
}
