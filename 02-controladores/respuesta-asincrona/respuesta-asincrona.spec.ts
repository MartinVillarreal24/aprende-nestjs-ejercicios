import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('respuesta-asincrona: GET /clima/lima', () => {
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

  it('espera la temperatura antes de responder', async () => {
    const res = await request(app.getHttpServer()).get('/clima/lima');

    expect(res.status, 'GET /clima/lima debería responder con estado 200.').toBe(200);
    expect(
      res.body,
      'La respuesta debería ser { ciudad: "Lima", grados: 21 }. Usa `await leerTemperatura(\'Lima\')` dentro de un método `async`.',
    ).toEqual({ ciudad: 'Lima', grados: 21 });
  });
});
