import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('filtro-por-controlador', () => {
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

  it('la tienda responde con el filtro', async () => {
    const res = await request(app.getHttpServer()).get('/tienda');

    expect(res.status, 'GET /tienda debería dar 404.').toBe(404);
    expect(res.body, 'GET /tienda debería usar EnEspanolFilter: añade @UseFilters(EnEspanolFilter) al controlador.').toEqual({ error: 'Recurso no disponible' });
  });

  it('el blog conserva la respuesta normal de Nest', async () => {
    const res = await request(app.getHttpServer()).get('/blog');

    expect(res.body, 'GET /blog no debería pasar por el filtro: no lo registres de forma global.').toEqual({ message: 'Not Found', statusCode: 404 });
  });
});
