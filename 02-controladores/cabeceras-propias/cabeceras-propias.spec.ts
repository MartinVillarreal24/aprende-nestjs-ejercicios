import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('cabeceras-propias: cabeceras', () => {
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

  it('GET /informes/ventas añade las dos cabeceras', async () => {
    const res = await request(app.getHttpServer()).get('/informes/ventas');

    expect(res.status, 'GET /informes/ventas debería responder con estado 200.').toBe(200);
    expect(res.headers['cache-control'], 'Falta la cabecera Cache-Control: no-store.').toBe('no-store');
    expect(res.headers['x-version'], 'Falta la cabecera X-Version con el valor "3".').toBe('3');
    expect(res.body, 'El cuerpo debería seguir siendo { total: 120 }.').toEqual({ total: 120 });
  });
});
