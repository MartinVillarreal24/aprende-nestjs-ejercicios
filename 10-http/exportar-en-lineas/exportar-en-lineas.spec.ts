import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ClientesController } from './clientes.controller.js';

@Module({ controllers: [ClientesController] })
class AppModule {}

describe('exportar-en-lineas: POST /clientes/exportar', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('envía un objeto JSON por línea', async () => {
    const res = await request(app.getHttpServer()).post('/clientes/exportar').buffer(true);
    expect(res.status, 'Debería responder 200: un POST responde 201 por defecto, cambia el código con @HttpCode(200).').toBe(200);
    expect(res.headers['content-type'], 'Cuando el primer elemento es un objeto, Nest usa application/x-ndjson. ¿Hace tu método un `yield` de cada cliente?').toContain('application/x-ndjson');

    const lineas = res.text.trim().split('\n');
    expect(lineas, 'Debería haber una línea por cliente.').toHaveLength(3);
    expect(lineas.map((l) => JSON.parse(l)), 'Cada línea es el JSON de un cliente, en orden.').toEqual([
      { id: 1, nombre: 'Ana' },
      { id: 2, nombre: 'Luis' },
      { id: 3, nombre: 'Marta' },
    ]);
  });
});
