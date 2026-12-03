import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('estado-dinamico: estado según la petición', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /cafe?tipo=latte responde 200 con el tipo', async () => {
    const res = await request(app.getHttpServer()).get('/cafe?tipo=latte');

    expect(res.status, 'GET /cafe?tipo=latte debería responder con estado 200.').toBe(200);
    expect(res.body, 'Debería devolver { tipo: "latte" }. Lee el parámetro con @Query(\'tipo\').').toEqual({ tipo: 'latte' });
  });

  it('GET /cafe sin tipo responde 400 y conserva el cuerpo', async () => {
    const res = await request(app.getHttpServer()).get('/cafe');

    expect(res.status, 'GET /cafe sin `tipo` debería responder con estado 400. Cámbialo con res.status(400).').toBe(400);
    expect(
      res.body,
      'El cuerpo debería ser { error: "Falta el tipo de café" }. Si no llega, usa @Res({ passthrough: true }) para que Nest siga enviando lo que devuelves.',
    ).toEqual({ error: 'Falta el tipo de café' });
  });
});
