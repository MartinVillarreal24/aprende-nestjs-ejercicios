import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PedidosModule } from './pedidos.js';

describe('controlador-de-pedidos', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [PedidosModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /pedidos crea un pedido con el comando', async () => {
    const res = await request(app.getHttpServer())
      .post('/pedidos')
      .send({ cliente: 'Ana' });

    expect(res.status, 'POST /pedidos debería responder 201.').toBe(201);
    expect(
      res.body,
      'POST /pedidos debería devolver el pedido creado: { id: 1, cliente: "Ana" }.',
    ).toEqual({ id: 1, cliente: 'Ana' });
  });

  it('GET /pedidos/:id devuelve el pedido con la consulta', async () => {
    await request(app.getHttpServer()).post('/pedidos').send({ cliente: 'Luis' });
    const res = await request(app.getHttpServer()).get('/pedidos/2');

    expect(res.status, 'GET /pedidos/2 debería responder 200.').toBe(200);
    expect(res.body).toEqual({ id: 2, cliente: 'Luis' });
  });

  it('GET /pedidos/:id responde 404 si no existe', async () => {
    const res = await request(app.getHttpServer()).get('/pedidos/99');

    expect(
      res.status,
      'GET /pedidos/99 debería responder 404: lanza NotFoundException cuando la consulta no devuelve nada.',
    ).toBe(404);
  });
});
