import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { describe, expect, it } from 'vitest';
import { etiquetas } from './schema.js';

// El esquema inicial no tiene todas las columnas: se tratan como `any` para que el archivo compile con ambas versiones.
const tabla: any = etiquetas;

async function baseDeDatos() {
  const cliente = createClient({ url: ':memory:' });
  await cliente.execute(
    "CREATE TABLE etiquetas (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, nombre text NOT NULL UNIQUE, color text DEFAULT '#888888' NOT NULL, creada_en integer NOT NULL)",
  );
  return drizzle(cliente);
}

describe('esquema-de-etiquetas: la tabla etiquetas', () => {
  it('rellena el color por defecto y la fecha de creación', async () => {
    const db = await baseDeDatos();

    await db.insert(tabla).values({ nombre: 'urgente' });
    const [etiqueta]: any[] = await db.select().from(tabla);

    expect(etiqueta?.nombre, 'No se pudo leer el nombre de la etiqueta guardada. ¿La columna se llama "nombre"?').toBe('urgente');
    expect(etiqueta?.color, 'Si no se indica el color, debería valer "#888888". Añade .default(\'#888888\').').toBe('#888888');
    expect(etiqueta?.creadaEn, 'creadaEn debería ser un objeto Date. Usa integer(\'creada_en\', { mode: \'timestamp\' }).').toBeInstanceOf(Date);
  });

  it('la fecha de creación es la actual', async () => {
    const db = await baseDeDatos();
    const antes = Date.now() - 2000;

    await db.insert(tabla).values({ nombre: 'hoy' });
    const [etiqueta]: any[] = await db.select().from(tabla);

    expect(
      etiqueta?.creadaEn.getTime() ?? 0,
      'creadaEn debería rellenarse sola con la fecha actual. Usa .$defaultFn(() => new Date()).',
    ).toBeGreaterThan(antes);
  });

  it('no admite dos etiquetas con el mismo nombre', async () => {
    const db = await baseDeDatos();

    await db.insert(tabla).values({ nombre: 'repetida' });
    const segundo = db.insert(tabla).values({ nombre: 'repetida' });

    await expect(segundo, 'La segunda etiqueta con el mismo nombre debería fallar.').rejects.toThrow();
  });

  it('el esquema declara nombre único y obligatorio', () => {
    expect(tabla.nombre.notNull, 'La columna "nombre" debería ser obligatoria (.notNull()).').toBe(true);
    expect(tabla.nombre.isUnique, 'La columna "nombre" debería ser única (.unique()).').toBe(true);
  });
});
