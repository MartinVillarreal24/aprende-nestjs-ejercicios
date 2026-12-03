import { Injectable, Module } from '@nestjs/common';
import { DrizzleModule, InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey(),
  titulo: text('titulo').notNull(),
});

@Injectable()
export class ArchivoService {
  constructor(@InjectDrizzle() private readonly principal: LibSQLDatabase) {}

  // Copia la tarea a la base "archivo" y la borra de la principal.
  async archivar(id: number): Promise<void> {
    throw new Error('Pendiente: implementa archivar()');
  }
}

// La base principal está en DB_PRINCIPAL. Registra además una segunda base
// con nombre 'archivo' en DB_ARCHIVO e inyéctala en el servicio con su nombre.
@Module({
  imports: [DrizzleModule.forRoot({ drizzle, connection: process.env.DB_PRINCIPAL! })],
  providers: [ArchivoService],
})
export class ArchivoModule {}
