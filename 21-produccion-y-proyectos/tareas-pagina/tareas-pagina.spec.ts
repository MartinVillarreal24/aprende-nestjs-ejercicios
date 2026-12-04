import { BadRequestException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { listar, tasks } from './pagina.js';

describe('tareas-pagina: listar', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'pagina-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(
      'CREATE TABLE tasks (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, project_id integer NOT NULL, title text NOT NULL, created_at integer NOT NULL);',
    );
    db = drizzle({ client });
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  const titulos = (items: { title: string }[]) => items.map((t) => t.title);

  async function recorrer(projectId: number, limit: number) {
    const paginas: string[][] = [];
    let cursor: string | undefined;
    do {
      const pagina = await listar(db, projectId, limit, cursor);
      paginas.push(titulos(pagina.items));
      cursor = pagina.nextCursor ?? undefined;
    } while (cursor);
    return paginas;
  }

  it('devuelve páginas del tamaño pedido y null al llegar al final', async () => {
    await db.insert(tasks).values([1, 2, 3, 4, 5].map((n) => ({ projectId: 1, title: `t${n}`, createdAt: 1000 + n })));
    const primera = await listar(db, 1, 2);
    expect(titulos(primera.items)).toEqual(['t1', 't2']);
    expect(primera.nextCursor, 'Con 3 tareas más todavía debería haber cursor.').not.toBeNull();
    expect(await recorrer(1, 2), 'Las páginas deberían ser [t1,t2], [t3,t4], [t5].').toEqual([['t1', 't2'], ['t3', 't4'], ['t5']]);
  });

  it('una lista que cabe justa no inventa una página vacía', async () => {
    await db.insert(tasks).values([1, 2].map((n) => ({ projectId: 1, title: `t${n}`, createdAt: n })));
    const pagina = await listar(db, 1, 2);
    expect(pagina.nextCursor, 'Con exactamente 2 tareas y limit 2 no hay página siguiente.').toBeNull();
  });

  it('solo muestra las tareas del proyecto pedido', async () => {
    await db.insert(tasks).values([
      { projectId: 1, title: 'mia', createdAt: 1 },
      { projectId: 2, title: 'ajena', createdAt: 2 },
    ]);
    expect(titulos((await listar(db, 1, 10)).items)).toEqual(['mia']);
  });

  it('las tareas con el mismo createdAt no se repiten ni se pierden', async () => {
    await db.insert(tasks).values([1, 2, 3, 4, 5].map((n) => ({ projectId: 1, title: `t${n}`, createdAt: 500 })));
    expect(await recorrer(1, 2), 'Con createdAt iguales el desempate es el id.').toEqual([['t1', 't2'], ['t3', 't4'], ['t5']]);
  });

  it('una tarea nueva entre dos páginas no desplaza las demás', async () => {
    await db.insert(tasks).values([1, 2, 3, 4].map((n) => ({ projectId: 1, title: `t${n}`, createdAt: 100 + n })));
    const primera = await listar(db, 1, 2);
    await db.insert(tasks).values({ projectId: 1, title: 'nueva', createdAt: 999 });
    const segunda = await listar(db, 1, 2, primera.nextCursor!);
    expect(titulos(segunda.items), 'Una tarea nueva al final no cambia la segunda página: debería seguir siendo [t3, t4].').toEqual(['t3', 't4']);
    expect(titulos((await listar(db, 1, 2, segunda.nextCursor!)).items)).toEqual(['nueva']);
  });

  it('una tarea insertada ANTES del cursor no repite la que ya viste', async () => {
    await db.insert(tasks).values([1, 2, 3].map((n) => ({ projectId: 1, title: `t${n}`, createdAt: 100 + n })));
    const primera = await listar(db, 1, 2);
    await db.insert(tasks).values({ projectId: 1, title: 'vieja', createdAt: 1 });
    const segunda = await listar(db, 1, 2, primera.nextCursor!);
    expect(titulos(segunda.items), 'Con OFFSET saldría t2 otra vez; con un cursor sale solo t3.').toEqual(['t3']);
  });

  it('un cursor que no se entiende es un BadRequestException', async () => {
    await expect(listar(db, 1, 2, '%%%no-es-un-cursor')).rejects.toBeInstanceOf(BadRequestException);
  });
});
