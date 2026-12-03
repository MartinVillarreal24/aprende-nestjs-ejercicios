import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('limite-de-complejidad', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string, variables?: Record<string, unknown>) =>
    request(app.getHttpServer()).post('/graphql').send({ query, variables });

  it('deja pasar una consulta barata', async () => {
    const res = await consultar('{ cliente { nombre pedidos(ultimos: 3) { codigo } } }');

    expect(res.status).toBe(200);
    expect(res.body.data.cliente.pedidos, 'Una consulta de complejidad 5 debería ejecutarse.').toHaveLength(3);
  });

  it('rechaza una consulta que supera el máximo', async () => {
    const res = await consultar('{ cliente { pedidos(ultimos: 40) { codigo } } }');

    expect(res.status, 'Una consulta demasiado compleja debería responder 400.').toBe(400);
    expect(res.body.errors?.[0]?.message).toBe('Consulta demasiado compleja: 41. Máximo permitido: 15');
    expect(res.body.errors[0].extensions.code).toBe('CONSULTA_COMPLEJA');
  });

  it('el límite se calcula con las variables', async () => {
    const res = await consultar('query Pide($n: Int) { cliente { pedidos(ultimos: $n) { codigo } } }', { n: 30 });

    expect(res.status, 'Con n = 30 la complejidad es 31 y debería rechazarse.').toBe(400);
  });

  it('el límite es 15, no 14', async () => {
    const res = await consultar('{ cliente { pedidos(ultimos: 14) { codigo } } }');

    expect(res.status, 'Complejidad exacta de 15 (1 + 14): se permite, solo se rechaza lo que supere el máximo.').toBe(200);
  });
});
