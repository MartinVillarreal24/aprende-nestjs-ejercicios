import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('comodin-de-estaticos: comodín con nombre', () => {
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

  it('GET /estaticos/css/app.css devuelve la ruta completa', async () => {
    const res = await request(app.getHttpServer()).get('/estaticos/css/app.css');

    expect(res.status, 'GET /estaticos/css/app.css debería responder con estado 200. Si recibes 404, la ruta aún no acepta varios segmentos.').toBe(200);
    expect(res.body, 'Debería devolver { archivo: "css/app.css" }: une los segmentos con "/".').toEqual({ archivo: 'css/app.css' });
  });

  it('GET /estaticos también responde, con archivo vacío', async () => {
    const res = await request(app.getHttpServer()).get('/estaticos');

    expect(res.status, 'GET /estaticos debería responder con estado 200 aunque no haya nada después.').toBe(200);
    expect(res.body, 'Debería devolver { archivo: "" }.').toEqual({ archivo: '' });
  });
});
