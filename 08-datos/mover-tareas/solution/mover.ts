import { count, eq } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const proyectos = sqliteTable('proyectos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nombre: text('nombre').notNull(),
});

export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titulo: text('titulo').notNull(),
  proyectoId: integer('proyecto_id').references(() => proyectos.id),
});

// Pasa todas las tareas del proyecto `desde` al proyecto `hasta` y borra
// el proyecto `desde`. Un proyecto no puede tener más de 3 tareas: si el
// destino se pasa, lanza un Error y todo debe quedar como estaba (las tareas
// no se mueven y el proyecto `desde` no se borra).
// Devuelve cuántas tareas se movieron.
export async function moverTareas(
  db: LibSQLDatabase<Record<string, unknown>>,
  desde: number,
  hasta: number,
): Promise<number> {
  return db.transaction(async (tx) => {
    const movidas = await tx
      .update(tareas)
      .set({ proyectoId: hasta })
      .where(eq(tareas.proyectoId, desde))
      .returning();
    const [{ total }] = await tx
      .select({ total: count() })
      .from(tareas)
      .where(eq(tareas.proyectoId, hasta));
    if (total > 3) {
      throw new Error(`El proyecto ${hasta} se pasaría de 3 tareas`);
    }
    await tx.delete(proyectos).where(eq(proyectos.id, desde));
    return movidas.length;
  });
}
