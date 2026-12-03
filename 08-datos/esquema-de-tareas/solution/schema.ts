import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Edita esta tabla: además del id, necesita estas columnas.
//   titulo  texto, obligatorio
//   hecha   booleano, obligatorio, vale false por defecto
export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titulo: text('titulo').notNull(),
  hecha: integer('hecha', { mode: 'boolean' }).notNull().default(false),
});
