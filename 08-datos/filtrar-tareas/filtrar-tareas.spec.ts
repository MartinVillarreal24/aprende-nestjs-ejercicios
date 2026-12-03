import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { beforeEach, describe, expect, it } from 'vitest';
import { buscar, contarHechas, pendientes, tareas, ultimas } from './consultas.js';

describe('filtrar-tareas: consultas con Drizzle', () => {
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    const cliente = createClient({ url: ':memory:' });
    await cliente.execute(
      'CREATE TABLE tareas (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, titulo text NOT NULL, hecha integer DEFAULT false NOT NULL)',
    );
    db = drizzle(cliente);
    await db.insert(tareas).values([
      { titulo: 'Comprar pan', hecha: true },
      { titulo: 'Pintar la puerta', hecha: false },
      { titulo: 'Comprar pintura', hecha: false },
      { titulo: 'Llamar al banco', hecha: true },
    ]);
  });

  it('pendientes() devuelve solo las tareas sin hacer, por id', async () => {
    const lista = await pendientes(db);

    expect(
      lista.map((t) => t.titulo),
      'pendientes() debería devolver "Pintar la puerta" y "Comprar pintura", en ese orden.',
    ).toEqual(['Pintar la puerta', 'Comprar pintura']);
  });

  it('buscar() encuentra los títulos que contienen el texto', async () => {
    const lista = await buscar(db, 'comprar');

    expect(
      lista.map((t) => t.titulo),
      'buscar("comprar") debería devolver "Comprar pan" y "Comprar pintura". Usa like() con % a cada lado del texto.',
    ).toEqual(['Comprar pan', 'Comprar pintura']);
  });

  it('ultimas() devuelve las más recientes primero y respeta el límite', async () => {
    const lista = await ultimas(db, 2);

    expect(
      lista.map((t) => t.id),
      'ultimas(2) debería devolver las tareas con id 4 y 3, en ese orden. Usa orderBy(desc(...)) y limit().',
    ).toEqual([4, 3]);
  });

  it('contarHechas() cuenta las tareas hechas', async () => {
    expect(await contarHechas(db), 'Hay dos tareas hechas. Usa count() en un select y filtra con where().').toBe(2);
  });
});
