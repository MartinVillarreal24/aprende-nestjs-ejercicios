import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AjustesService, AppModule } from './app.module.js';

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

  it('sigue a AjustesService si la ruta cambia', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(AjustesService)
      .useValue({ rutaGraphql: '/otra/ruta' })
      .compile();
    const otra = moduleRef.createNestApplication();
    await otra.init();
    const res = await request(otra.getHttpServer()).post('/otra/ruta').send({ query: '{ saludo }' });
    await otra.close();

    expect(res.status, 'La ruta no debe estar escrita a mano: con otra rutaGraphql en AjustesService, el grafo debería responder allí.').toBe(200);
  });
});
