import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Edita esta tabla para que tenga, además del id:
//   nombre     texto, obligatorio y único
//   color      texto, vale '#888888' por defecto
//   creadaEn   fecha (integer en modo 'timestamp'), obligatoria,
//              se rellena sola con la fecha actual (columna "creada_en")
export const etiquetas = sqliteTable('etiquetas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nombre: text('nombre').notNull().unique(),
  color: text('color').notNull().default('#888888'),
  creadaEn: integer('creada_en', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});
