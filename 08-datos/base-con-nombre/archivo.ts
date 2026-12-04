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

  // Exercise: copy the task to the "archivo" database and delete it from the main one.
  async archivar(id: number): Promise<void> {
    throw new Error('Pendiente: implementa archivar()');
  }
}

// The main database is in DB_PRINCIPAL. Also register a second database
// named 'archivo' in DB_ARCHIVO and inject it into the service by name.
@Module({
  imports: [DrizzleModule.forRoot({ drizzle, connection: process.env.DB_PRINCIPAL! })],
  providers: [ArchivoService],
})
export class ArchivoModule {}
