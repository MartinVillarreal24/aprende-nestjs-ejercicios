import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('ruta-tapada: orden de las rutas', () => {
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

  it('GET /pedidos/ultimo llega al método ultimo()', async () => {
    const res = await request(app.getHttpServer()).get('/pedidos/ultimo');

    expect(
      res.text,
      'GET /pedidos/ultimo debería devolver "El último pedido". Si recibes "Pedido ultimo", la ruta con :id se registra antes y se lo queda.',
    ).toBe('El último pedido');
  });

  it('GET /pedidos/42 sigue llegando al método uno()', async () => {
    const res = await request(app.getHttpServer()).get('/pedidos/42');

    expect(res.text, 'GET /pedidos/42 debería devolver "Pedido 42".').toBe('Pedido 42');
  });
});
