import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('interceptor-envoltorio', () => {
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

  it('envuelve una lista', async () => {
    const res = await request(app.getHttpServer()).get('/libros');

    expect(res.body, 'GET /libros debería devolver { ok: true, datos: [...] }. Usa map() de rxjs sobre next.handle().').toEqual({ ok: true, datos: ['El nido', 'Ramas'] });
  });

  it('envuelve cualquier valor, también un texto', async () => {
    const res = await request(app.getHttpServer()).get('/libros/titulo');

    expect(res.body, 'GET /libros/titulo debería devolver { ok: true, datos: "El nido" }.').toEqual({ ok: true, datos: 'El nido' });
  });
});
