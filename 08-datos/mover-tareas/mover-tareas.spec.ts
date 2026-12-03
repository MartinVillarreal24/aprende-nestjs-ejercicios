import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { moverTareas, proyectos, tareas } from './mover.js';

describe('mover-tareas: transacción', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'mover-'));
    const cliente = createClient({ url: `file:${join(carpeta, 'datos.db')}` });
    await cliente.execute('CREATE TABLE proyectos (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, nombre text NOT NULL)');
    await cliente.execute(
      'CREATE TABLE tareas (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, titulo text NOT NULL, proyecto_id integer REFERENCES proyectos(id))',
    );
    db = drizzle(cliente);
    await db.insert(proyectos).values([{ nombre: 'Casa' }, { nombre: 'Trabajo' }, { nombre: 'Archivo' }]);
    await db.insert(tareas).values([
      { titulo: 'Pintar', proyectoId: 1 },
      { titulo: 'Barrer', proyectoId: 1 },
      { titulo: 'Enviar informe', proyectoId: 2 },
      { titulo: 'Llamar al cliente', proyectoId: 2 },
    ]);
  });

  afterEach(() => {
    db.$client.close();
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('mueve las tareas y borra el proyecto de origen', async () => {
    const movidas = await moverTareas(db, 1, 3);

    const filas = await db.select().from(tareas).orderBy(tareas.id);
    expect(movidas, 'moverTareas() debería devolver cuántas tareas movió (2).').toBe(2);
    expect(
      filas.map((t) => t.proyectoId),
      'Las dos tareas de "Casa" deberían pertenecer ahora al proyecto 3.',
    ).toEqual([3, 3, 2, 2]);
    expect(
      (await db.select().from(proyectos)).map((p) => p.id),
      'El proyecto 1 debería haberse borrado.',
    ).toEqual([2, 3]);
  });

  it('si el destino se pasa de 3 tareas, no cambia nada', async () => {
    await expect(
      moverTareas(db, 1, 2),
      'moverTareas(1, 2) debería lanzar un Error: el proyecto 2 ya tiene 2 tareas y pasaría a 4.',
    ).rejects.toThrow();

    const filas = await db.select().from(tareas).orderBy(tareas.id);
    expect(
      filas.map((t) => t.proyectoId),
      'Tras el error las tareas deberían seguir donde estaban: haz todo dentro de db.transaction() para que se deshaga.',
    ).toEqual([1, 1, 2, 2]);
    expect(
      (await db.select().from(proyectos)).length,
      'Tras el error el proyecto 1 no debería haberse borrado.',
    ).toBe(3);
  });
});
