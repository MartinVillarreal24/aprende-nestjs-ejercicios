import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('interceptor-errores-de-dominio', () => {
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

  it('el error de stock se convierte en 409', async () => {
    const res = await request(app.getHttpServer()).get('/pedidos/agotado');

    expect(res.status, 'GET /pedidos/agotado debería dar 409: convierte SinStockError en ConflictException con catchError.').toBe(409);
    expect(res.body.message, 'El mensaje debería ser "Sin stock: lámpara" (el del error original).').toBe('Sin stock: lámpara');
  });

  it('los demás errores siguen su camino', async () => {
    const res = await request(app.getHttpServer()).get('/pedidos/roto');

    expect(res.status, 'Un error cualquiera debería seguir dando 500: vuelve a lanzarlo con throwError.').toBe(500);
  });
});
