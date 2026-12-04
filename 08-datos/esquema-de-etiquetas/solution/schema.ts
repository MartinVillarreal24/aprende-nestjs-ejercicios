import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Exercise: edit this table so that, besides the id, it has:
//   nombre     text, required and unique
//   color      text, '#888888' by default
//   creadaEn   date (integer in 'timestamp' mode), required,
//              filled in with the current date (column "creada_en")
export const etiquetas = sqliteTable('etiquetas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nombre: text('nombre').notNull().unique(),
  color: text('color').notNull().default('#888888'),
  creadaEn: integer('creada_en', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});
