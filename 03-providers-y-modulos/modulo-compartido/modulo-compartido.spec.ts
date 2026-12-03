import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('modulo-compartido', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('el blog y la tienda cuentan sobre el mismo servicio', async () => {
    const servidor = app.getHttpServer();
    const blog = await request(servidor).get('/blog');
    const tienda = await request(servidor).get('/tienda');
    const blog2 = await request(servidor).get('/blog');

    expect(blog.body, 'La primera visita a /blog debería dar { visitas: 1 }.').toEqual({ visitas: 1 });
    expect(
      tienda.body,
      'La visita a /tienda debería dar { visitas: 2 }: los dos módulos deben compartir una sola instancia de VisitasService.',
    ).toEqual({ visitas: 2 });
    expect(blog2.body, 'La tercera visita debería dar { visitas: 3 }.').toEqual({ visitas: 3 });
  });
});
