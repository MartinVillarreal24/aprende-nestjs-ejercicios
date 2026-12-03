import { integer, sqliteTable } from 'drizzle-orm/sqlite-core';

// Edita esta tabla para que tenga, además del id:
//   nombre     texto, obligatorio y único
//   color      texto, vale '#888888' por defecto
//   creadaEn   fecha (integer en modo 'timestamp'), obligatoria,
//              se rellena sola con la fecha actual (columna "creada_en")
export const etiquetas = sqliteTable('etiquetas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
});
