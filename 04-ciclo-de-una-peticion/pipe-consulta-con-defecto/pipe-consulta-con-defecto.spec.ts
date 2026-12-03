import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pipe-consulta-con-defecto', () => {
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

  it('sin parámetros usa los valores por defecto', async () => {
    const res = await request(app.getHttpServer()).get('/busqueda');

    expect(res.body, 'GET /busqueda sin parámetros debería devolver { pagina: 1, activos: false } (con números y booleanos reales).').toEqual({ pagina: 1, activos: false });
  });

  it('convierte los valores recibidos', async () => {
    const res = await request(app.getHttpServer()).get('/busqueda?pagina=3&activos=true');

    expect(res.body, 'GET /busqueda?pagina=3&activos=true debería devolver { pagina: 3, activos: true } con tipos number y boolean.').toEqual({ pagina: 3, activos: true });
  });

  it('rechaza una página que no es número', async () => {
    const res = await request(app.getHttpServer()).get('/busqueda?pagina=dos');

    expect(res.status, 'GET /busqueda?pagina=dos debería dar 400.').toBe(400);
  });
});
