import { count, desc, eq, like } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titulo: text('titulo').notNull(),
  hecha: integer('hecha', { mode: 'boolean' }).notNull().default(false),
});

export type Tarea = typeof tareas.$inferSelect;

// Las tareas que todavía no están hechas, ordenadas por id.
export async function pendientes(db: LibSQLDatabase<Record<string, unknown>>): Promise<Tarea[]> {
  return db.select().from(tareas).where(eq(tareas.hecha, false)).orderBy(tareas.id);
}

// Las tareas cuyo título contiene el texto (sin importar mayúsculas), por id.
// Pista: SQLite compara con LIKE sin distinguir mayúsculas.
export async function buscar(db: LibSQLDatabase<Record<string, unknown>>, texto: string): Promise<Tarea[]> {
  return db
    .select()
    .from(tareas)
    .where(like(tareas.titulo, `%${texto}%`))
    .orderBy(tareas.id);
}

// Las `cuantas` tareas más recientes (id más alto primero).
export async function ultimas(db: LibSQLDatabase<Record<string, unknown>>, cuantas: number): Promise<Tarea[]> {
  return db.select().from(tareas).orderBy(desc(tareas.id)).limit(cuantas);
}

// Cuántas tareas están hechas.
export async function contarHechas(db: LibSQLDatabase<Record<string, unknown>>): Promise<number> {
  const [fila] = await db
    .select({ total: count() })
    .from(tareas)
    .where(eq(tareas.hecha, true));
  return fila.total;
}
