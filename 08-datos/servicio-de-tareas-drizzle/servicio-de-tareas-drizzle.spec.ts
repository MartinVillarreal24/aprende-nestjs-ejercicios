import { NotFoundException } from '@nestjs/common';
import { DrizzleModule, getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TareasService } from './tareas.js';

describe('servicio-de-tareas-drizzle: TareasService', () => {
  let carpeta: string;
  let servicio: TareasService;
  let cerrar: () => Promise<void>;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'drizzle-'));
    const moduleRef = await Test.createTestingModule({
      imports: [DrizzleModule.forRoot({ drizzle, connection: `file:${join(carpeta, 'datos.db')}` })],
      providers: [TareasService],
    }).compile();
    await moduleRef.init();
    const db = moduleRef.get<LibSQLDatabase & { $client: { execute(sql: string): Promise<unknown> } }>(getDrizzleToken());
    await db.$client.execute(
      'CREATE TABLE tareas (id integer PRIMARY KEY AUTOINCREMENT NOT NULL, titulo text NOT NULL, hecha integer DEFAULT false NOT NULL)',
    );
    servicio = moduleRef.get(TareasService);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('crear() guarda la tarea y devuelve la fila con su id', async () => {
    const tarea = await servicio.crear('Aprender Drizzle');

    expect(tarea, 'crear() debería devolver la tarea guardada, con id 1 y hecha en false.').toEqual({
      id: 1,
      titulo: 'Aprender Drizzle',
      hecha: false,
    });
  });

  it('listar() devuelve las tareas ordenadas por id', async () => {
    await servicio.crear('Primera');
    await servicio.crear('Segunda');

    const todas = await servicio.listar();

    expect(
      todas.map((t) => t.titulo),
      'listar() debería devolver las tareas en el orden en que se crearon.',
    ).toEqual(['Primera', 'Segunda']);
  });

  it('completar() marca la tarea como hecha', async () => {
    const { id } = await servicio.crear('Regar las plantas');

    const tarea = await servicio.completar(id);

    expect(tarea.hecha, 'completar() debería devolver la tarea con hecha en true.').toBe(true);
    expect((await servicio.listar())[0]?.hecha, 'El cambio debería quedar guardado en la base de datos.').toBe(true);
  });

  it('completar() con un id que no existe lanza NotFoundException', async () => {
    await expect(
      servicio.completar(99),
      'completar(99) debería lanzar NotFoundException cuando la tarea no existe.',
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('borrar() elimina la tarea', async () => {
    const { id } = await servicio.crear('Temporal');

    await servicio.borrar(id);

    expect(await servicio.listar(), 'Después de borrar() no debería quedar ninguna tarea.').toEqual([]);
  });
});
