import { createClient, type Client } from '@libsql/client';
import { beforeEach, describe, expect, it } from 'vitest';
import { RepositorioDeTareas } from './repositorio.js';

describe('modificar-con-sql: INSERT, UPDATE y DELETE', () => {
  let cliente: Client;
  let repositorio: RepositorioDeTareas;

  beforeEach(async () => {
    cliente = createClient({ url: ':memory:' });
    await cliente.execute('CREATE TABLE tareas (id integer PRIMARY KEY AUTOINCREMENT, titulo text NOT NULL, hecha integer NOT NULL DEFAULT 0)');
    repositorio = new RepositorioDeTareas(cliente);
  });

  async function filas() {
    return (await cliente.execute('SELECT id, titulo, hecha FROM tareas ORDER BY id')).rows.map((f) => ({ ...f }));
  }

  it('agregar() inserta una tarea sin hacer y devuelve su id', async () => {
    const primero = await repositorio.agregar('Pagar la luz');
    const segundo = await repositorio.agregar('Comprar pan');

    expect([primero, segundo], 'agregar() debería devolver el id de la tarea nueva: 1 y luego 2.').toEqual([1, 2]);
    expect(await filas(), 'Las dos tareas deberían quedar guardadas con hecha en 0.').toEqual([
      { id: 1, titulo: 'Pagar la luz', hecha: 0 },
      { id: 2, titulo: 'Comprar pan', hecha: 0 },
    ]);
  });

  it('agregar() usa parámetros: guarda el texto tal cual, comillas incluidas', async () => {
    const peligroso = "Dani'); DROP TABLE tareas; --";

    await repositorio.agregar(peligroso);

    expect(
      (await filas()).map((f) => f.titulo),
      'El título debería guardarse como texto, sin interpretarse como SQL. Usa ? y args en lugar de pegar el texto en la sentencia.',
    ).toEqual([peligroso]);
  });

  it('completar() marca la tarea y dice si existía', async () => {
    const id = await repositorio.agregar('Regar');

    expect(await repositorio.completar(id), 'completar() debería devolver true si la tarea existía.').toBe(true);
    expect(await repositorio.completar(99), 'completar(99) debería devolver false: esa tarea no existe.').toBe(false);
    expect((await filas())[0]?.hecha, 'La tarea debería quedar con hecha en 1.').toBe(1);
  });

  it('borrar() elimina la tarea y cuenta las filas borradas', async () => {
    const id = await repositorio.agregar('Temporal');

    expect(await repositorio.borrar(id), 'borrar() debería devolver 1 cuando borra una tarea.').toBe(1);
    expect(await repositorio.borrar(id), 'borrar() debería devolver 0 cuando la tarea ya no existe.').toBe(0);
    expect(await filas(), 'No debería quedar ninguna tarea.').toEqual([]);
  });
});
