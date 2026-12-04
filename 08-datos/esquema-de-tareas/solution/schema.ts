import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Exercise: edit this table: besides the id, it needs these columns.
//   titulo  text, required
//   hecha   boolean, required, false by default
export const tareas = sqliteTable('tareas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titulo: text('titulo').notNull(),
  hecha: integer('hecha', { mode: 'boolean' }).notNull().default(false),
});
