import { createClient } from '@libsql/client';
import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { drizzle } from 'drizzle-orm/libsql';
import { describe, expect, it } from 'vitest';
import { tareas } from './schema.js';

// El esquema inicial no tiene todas las columnas: se tratan como `any` para que el archivo compile con ambas versiones.
const tabla: any = tareas;

function columna(nombre: string) {
  return getTableConfig(tareas).columns.find((c) => c.name === nombre);
}

describe('esquema-de-tareas: la tabla tareas', () => {
  it('tiene las columnas id, titulo y hecha', () => {
    const nombres = getTableConfig(tareas).columns.map((c) => c.name);

    expect(nombres, 'La tabla debería tener las columnas "id", "titulo" y "hecha". Revisa que el primer argumento de cada columna sea ese nombre.').toEqual(['id', 'titulo', 'hecha']);
  });

  it('titulo es texto y obligatorio', () => {
    const titulo = columna('titulo');

    expect(titulo?.getSQLType(), 'La columna "titulo" debería ser de tipo texto (usa text()).').toBe('text');
    expect(titulo?.notNull, 'La columna "titulo" debería ser obligatoria. Añade .notNull().').toBe(true);
  });

  it('hecha es un booleano obligatorio que vale false por defecto', () => {
    const hecha = columna('hecha');

    expect(hecha?.notNull, 'La columna "hecha" debería ser obligatoria. Añade .notNull().').toBe(true);
    expect(hecha?.default, 'La columna "hecha" debería valer false por defecto. Añade .default(false).').toBe(false);
  });

  it('guarda y lee una tarea nueva con hecha en false', async () => {
    const cliente = createClient({ url: ':memory:' });
    await cliente.execute(
      'CREATE TABLE tareas (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, titulo text NOT NULL, hecha integer DEFAULT false NOT NULL)',
    );
    const db = drizzle(cliente);

    await db.insert(tabla).values({ titulo: 'Aprender Drizzle' });
    const filas = await db.select().from(tabla);

    expect(filas, 'Después de insertar solo el título, la tarea debería leerse con hecha en false (booleano, no el número 0).').toEqual([
      { id: 1, titulo: 'Aprender Drizzle', hecha: false },
    ]);
  });
});
