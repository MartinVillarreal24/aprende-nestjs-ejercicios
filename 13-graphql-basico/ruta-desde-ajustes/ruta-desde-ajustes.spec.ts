import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('ruta-desde-ajustes', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('usa la ruta de AjustesService', async () => {
    const res = await request(app.getHttpServer()).post('/api/v2/graphql').send({ query: '{ saludo }' });

    expect(res.status, 'POST /api/v2/graphql debería responder: toma path de AjustesService.rutaGraphql con forRootAsync.').toBe(200);
    expect(res.body.data).toEqual({ saludo: 'hola' });
  });

  it('la ruta fija anterior ya no existe', async () => {
    const res = await request(app.getHttpServer()).post('/graphql').send({ query: '{ saludo }' });

    expect(res.status, 'POST /graphql debería dar 404: la ruta ya no se escribe a mano.').toBe(404);
  });
});
