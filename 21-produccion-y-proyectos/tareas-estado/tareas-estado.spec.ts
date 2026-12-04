import { ConflictException, NotFoundException } from '@nestjs/common';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { moverEstado, tasks } from './estado.js';

describe('tareas-estado: moverEstado', () => {
  let carpeta: string;
  let db: ReturnType<typeof drizzle>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'estado-'));
    const client = createClient({ url: `file:${join(carpeta, 'test.db')}` });
    await client.executeMultiple(
      "CREATE TABLE tasks (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, title text NOT NULL, status text DEFAULT 'todo' NOT NULL);",
    );
    db = drizzle({ client });
    await db.insert(tasks).values({ title: 'Diseñar la API' });
  });

  afterEach(() => {
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('mueve la tarea cuando el estado visto sigue siendo el actual', async () => {
    const tarea = await moverEstado(db, 1, 'todo', 'in_progress');
    expect(tarea, 'Debería devolver la tarea ya actualizada.').toEqual({ id: 1, title: 'Diseñar la API', status: 'in_progress' });
    expect((await db.select().from(tasks))[0].status).toBe('in_progress');
  });

  it('si alguien la movió antes, es un ConflictException y no cambia nada', async () => {
    await moverEstado(db, 1, 'todo', 'in_progress');
    await expect(moverEstado(db, 1, 'todo', 'done'), 'El cliente vio "todo" pero ya está "in_progress": 409.').rejects.toBeInstanceOf(ConflictException);
    expect((await db.select().from(tasks))[0].status, 'El estado debe seguir siendo in_progress.').toBe('in_progress');
  });

  it('una tarea que no existe es un NotFoundException', async () => {
    await expect(moverEstado(db, 99, 'todo', 'done')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('dos personas que ven el mismo estado: gana la primera, la segunda recibe el conflicto', async () => {
    const primera = await moverEstado(db, 1, 'todo', 'in_progress');
    expect(primera.status).toBe('in_progress');
    await expect(moverEstado(db, 1, 'todo', 'done')).rejects.toBeInstanceOf(ConflictException);
  });
});
