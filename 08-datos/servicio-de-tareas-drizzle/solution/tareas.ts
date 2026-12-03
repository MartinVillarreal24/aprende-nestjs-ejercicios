import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titulo: text('titulo').notNull(),
  hecha: integer('hecha', { mode: 'boolean' }).notNull().default(false),
});

export type Tarea = typeof tareas.$inferSelect;

@Injectable()
export class TareasService {
  constructor(@InjectDrizzle() private readonly db: LibSQLDatabase) {}

  // Guarda una tarea nueva y devuelve la fila completa (con su id).
  async crear(titulo: string): Promise<Tarea> {
    const [tarea] = await this.db.insert(tareas).values({ titulo }).returning();
    return tarea;
  }

  // Devuelve todas las tareas ordenadas por id.
  async listar(): Promise<Tarea[]> {
    return this.db.select().from(tareas).orderBy(tareas.id);
  }

  // Marca la tarea como hecha y la devuelve.
  // Si no existe, lanza NotFoundException.
  async completar(id: number): Promise<Tarea> {
    const [tarea] = await this.db
      .update(tareas)
      .set({ hecha: true })
      .where(eq(tareas.id, id))
      .returning();
    if (!tarea) {
      throw new NotFoundException(`La tarea ${id} no existe`);
    }
    return tarea;
  }

  // Borra la tarea. Si no existe no pasa nada.
  async borrar(id: number): Promise<void> {
    await this.db.delete(tareas).where(eq(tareas.id, id));
  }
}
