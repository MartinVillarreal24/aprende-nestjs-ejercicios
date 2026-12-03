import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BaseDeDatosModule } from './base-de-datos.module.js';

type Cliente = { $client: { execute(sql: string): Promise<{ rows: unknown[] }> } };

describe('modulo-drizzle-asincrono: BaseDeDatosModule', () => {
  let carpeta: string;
  let archivo: string;

  beforeEach(() => {
    carpeta = mkdtempSync(join(tmpdir(), 'drizzle-async-'));
    archivo = join(carpeta, 'datos.db');
    process.env.DB_URL = `file:${archivo}`;
  });

  afterEach(() => {
    delete process.env.DB_URL;
    rmSync(carpeta, { recursive: true, force: true });
  });

  it('abre la base de datos que indica ConfiguracionDb', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [BaseDeDatosModule] }).compile();
    await moduleRef.init();
    const db = moduleRef.get<Cliente>(getDrizzleToken());

    await db.$client.execute('CREATE TABLE notas (id integer PRIMARY KEY, texto text)');
    await db.$client.execute("INSERT INTO notas (texto) VALUES ('hola')");
    await moduleRef.close();

    expect(
      existsSync(archivo),
      'Se esperaba el archivo de la base de datos en la ruta de DB_URL. ¿Estás usando configuracion.url como connection?',
    ).toBe(true);
  });

  it('lo que se guarda sigue ahí al abrir la aplicación otra vez', async () => {
    const primera = await Test.createTestingModule({ imports: [BaseDeDatosModule] }).compile();
    await primera.init();
    const db1 = primera.get<Cliente>(getDrizzleToken());
    await db1.$client.execute('CREATE TABLE notas (id integer PRIMARY KEY, texto text)');
    await db1.$client.execute("INSERT INTO notas (texto) VALUES ('persistente')");
    await primera.close();

    const segunda = await Test.createTestingModule({ imports: [BaseDeDatosModule] }).compile();
    await segunda.init();
    const db2 = segunda.get<Cliente>(getDrizzleToken());
    const { rows } = await db2.$client.execute('SELECT texto FROM notas');
    await segunda.close();

    expect(rows.length, 'La base de datos debería conservar la nota al abrirla de nuevo. Una base en memoria empieza vacía cada vez.').toBe(1);
  });
});
