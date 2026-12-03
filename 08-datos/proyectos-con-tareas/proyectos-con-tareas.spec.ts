import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { beforeEach, describe, expect, it } from 'vitest';
import { esquema, listarProyectos, proyectos, tareas } from './relaciones.js';

describe('proyectos-con-tareas: relaciones', () => {
  let db: ReturnType<typeof drizzle<typeof esquema>>;

  beforeEach(async () => {
    const cliente = createClient({ url: ':memory:' });
    await cliente.execute('CREATE TABLE proyectos (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, nombre text NOT NULL)');
    await cliente.execute(
      'CREATE TABLE tareas (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, titulo text NOT NULL, proyecto_id integer REFERENCES proyectos(id))',
    );
    db = drizzle(cliente, { schema: esquema });
    await db.insert(proyectos).values([{ nombre: 'Casa' }, { nombre: 'Trabajo' }, { nombre: 'Vacío' }]);
    await db.insert(tareas).values([
      { titulo: 'Pintar', proyectoId: 1 },
      { titulo: 'Barrer', proyectoId: 1 },
      { titulo: 'Enviar informe', proyectoId: 2 },
      { titulo: 'Sin proyecto', proyectoId: null },
    ]);
  });

  it('cada proyecto trae sus tareas', async () => {
    const lista = await listarProyectos(db);

    expect(
      lista.map((p) => [p.nombre, p.tareas.map((t) => t.titulo)]),
      'listarProyectos() debería devolver cada proyecto con la lista de títulos de sus tareas. Declara la relación many(tareas) y usa with: { tareas: true }.',
    ).toEqual([
      ['Casa', ['Pintar', 'Barrer']],
      ['Trabajo', ['Enviar informe']],
      ['Vacío', []],
    ]);
  });

  it('la tarea conoce su proyecto', async () => {
    const tarea: any = await db.query.tareas.findFirst({
      where: (t, { eq }) => eq(t.id, 3),
      with: { proyecto: true },
    });

    expect(
      tarea?.proyecto?.nombre,
      'La relación de tareas debería llamarse "proyecto" y apuntar al proyecto de la tarea (one con fields y references).',
    ).toBe('Trabajo');
  });
});
