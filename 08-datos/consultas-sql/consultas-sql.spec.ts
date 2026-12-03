import { createClient, type Client } from '@libsql/client';
import { beforeAll, describe, expect, it } from 'vitest';
import { consultas } from './consultas.js';

describe('consultas-sql: SELECT a mano', () => {
  let cliente: Client;

  beforeAll(async () => {
    cliente = createClient({ url: ':memory:' });
    await cliente.execute(
      'CREATE TABLE tareas (id integer PRIMARY KEY, titulo text NOT NULL, hecha integer NOT NULL, prioridad integer NOT NULL)',
    );
    await cliente.execute(`INSERT INTO tareas (id, titulo, hecha, prioridad) VALUES
      (1, 'Pagar la luz', 0, 2),
      (2, 'Comprar pan', 1, 3),
      (3, 'Llamar al médico', 0, 1),
      (4, 'Regar las plantas', 0, 2),
      (5, 'Ordenar el escritorio', 1, 3)`);
  });

  async function filas(sql: string) {
    const resultado = await cliente.execute(sql);
    return resultado.rows.map((fila) => ({ ...fila }));
  }

  it('todas devuelve las cinco tareas por id', async () => {
    const lista = await filas(consultas.todas);

    expect(
      lista.map((f) => f.id),
      'La consulta "todas" debería devolver las cinco tareas (SELECT * FROM tareas) ordenadas por id.',
    ).toEqual([1, 2, 3, 4, 5]);
  });

  it('pendientes devuelve los títulos sin hacer, los urgentes primero', async () => {
    const lista = await filas(consultas.pendientes);

    expect(
      lista,
      'La consulta "pendientes" debería devolver solo la columna titulo: Llamar al médico, Pagar la luz y Regar las plantas (por prioridad y luego por id).',
    ).toEqual([{ titulo: 'Llamar al médico' }, { titulo: 'Pagar la luz' }, { titulo: 'Regar las plantas' }]);
  });

  it('total cuenta las tareas', async () => {
    const lista = await filas(consultas.total);

    expect(lista, 'La consulta "total" debería devolver una fila con la columna total igual a 5 (COUNT(*) AS total).').toEqual([{ total: 5 }]);
  });

  it('porPrioridad agrupa y cuenta', async () => {
    const lista = await filas(consultas.porPrioridad);

    expect(
      lista,
      'La consulta "porPrioridad" debería devolver una fila por prioridad con las columnas prioridad y cuantas (usa GROUP BY).',
    ).toEqual([
      { prioridad: 1, cuantas: 1 },
      { prioridad: 2, cuantas: 2 },
      { prioridad: 3, cuantas: 2 },
    ]);
  });
});
