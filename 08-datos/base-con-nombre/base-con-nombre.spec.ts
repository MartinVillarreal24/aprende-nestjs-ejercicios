import { getDrizzleToken } from '@nestjs/drizzle';
import { Test, type TestingModule } from '@nestjs/testing';
import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Creating two libSQL files and a Nest module can be slow when many suites run at once.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

type Db = LibSQLDatabase & { $client: { execute(sql: string): Promise<{ rows: unknown[][] }> } };

describe('base-con-nombre: dos bases de datos', () => {
  let carpeta: string;
  let moduleRef: TestingModule;

  beforeEach(async () => {
    carpeta = mkdtempSync(join(tmpdir(), 'archivo-'));
    process.env.DB_PRINCIPAL = `file:${join(carpeta, 'principal.db')}`;
    process.env.DB_ARCHIVO = `file:${join(carpeta, 'archivo.db')}`;
    const { ArchivoModule } = await import('./archivo.js');
    moduleRef = await Test.createTestingModule({ imports: [ArchivoModule] }).compile();
    await moduleRef.init();
  });

  afterEach(async () => {
    await moduleRef.close();
    delete process.env.DB_PRINCIPAL;
    delete process.env.DB_ARCHIVO;
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('archivar() mueve la tarea de la base principal a la base "archivo"', async () => {
    const principal = moduleRef.get<Db>(getDrizzleToken());
    let archivo: Db;
    try {
      archivo = moduleRef.get<Db>(getDrizzleToken('archivo'));
    } catch {
      expect.fail('No hay ninguna base registrada con el nombre "archivo". Añade DrizzleModule.forRoot({ name: \'archivo\', ... }).');
    }
    const crear = 'CREATE TABLE tareas (id integer PRIMARY KEY, titulo text NOT NULL)';
    await principal.$client.execute(crear);
    await archivo.$client.execute(crear);
    await principal.$client.execute("INSERT INTO tareas (id, titulo) VALUES (1, 'Vieja'), (2, 'Nueva')");

    const { ArchivoService } = await import('./archivo.js');
    await moduleRef.get(ArchivoService).archivar(1);

    const enPrincipal = await principal.$client.execute('SELECT titulo FROM tareas ORDER BY id');
    const enArchivo = await archivo.$client.execute('SELECT titulo FROM tareas ORDER BY id');
    expect(
      enPrincipal.rows.map((f) => f[0]),
      'La tarea 1 debería haberse borrado de la base principal y quedar solo "Nueva".',
    ).toEqual(['Nueva']);
    expect(
      enArchivo.rows.map((f) => f[0]),
      'La tarea 1 debería estar ahora en la base "archivo". Inyéctala con @InjectDrizzle(\'archivo\').',
    ).toEqual(['Vieja']);
  });
});
