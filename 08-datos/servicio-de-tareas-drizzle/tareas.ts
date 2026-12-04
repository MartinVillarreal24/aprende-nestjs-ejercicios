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

  // Exercise: save a new task and return the whole row (with its id).
  async crear(titulo: string): Promise<Tarea> {
    throw new Error('Pendiente: implementa crear()');
  }

  // Exercise: return every task ordered by id.
  async listar(): Promise<Tarea[]> {
    throw new Error('Pendiente: implementa listar()');
  }

  // Exercise: mark the task as done and return it.
  // If it does not exist, throw NotFoundException.
  async completar(id: number): Promise<Tarea> {
    throw new Error('Pendiente: implementa completar()');
  }

  // Exercise: delete the task. If it does not exist, nothing happens.
  async borrar(id: number): Promise<void> {
    throw new Error('Pendiente: implementa borrar()');
  }
}
