import { relations } from 'drizzle-orm';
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

// Exercise 1: declare the relations: a project has many tasks
//    and each task belongs to one project.
export const proyectosRelaciones = relations(proyectos, ({ many }) => ({
  tareas: many(tareas),
}));
export const tareasRelaciones = relations(tareas, ({ one }) => ({
  proyecto: one(proyectos, {
    fields: [tareas.proyectoId],
    references: [proyectos.id],
  }),
}));

export const esquema = { proyectos, tareas, proyectosRelaciones, tareasRelaciones };

export type ProyectoConTareas = typeof proyectos.$inferSelect & {
  tareas: (typeof tareas.$inferSelect)[];
};

// Exercise 2: return the projects (ordered by id), each one with its tasks,
//    using the relational API db.query.
export async function listarProyectos(
  db: LibSQLDatabase<typeof esquema>,
): Promise<ProyectoConTareas[]> {
  return db.query.proyectos.findMany({
    with: { tareas: true },
    orderBy: proyectos.id,
  });
}
