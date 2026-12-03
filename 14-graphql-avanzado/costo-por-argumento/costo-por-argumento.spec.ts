import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('costo-por-argumento', () => {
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

  it('el coste crece con cantidad', async () => {
    const res = await consultar('{ categoria { articulos(cantidad: 3) { nombre } } }');

    expect(
      res.body.extensions.complejidad,
      'categoria (1) + articulos (3 artículos x 1 del campo nombre) deberían sumar 4.',
    ).toBe(4);
  });

  it('sin cantidad se cuentan 10 artículos', async () => {
    const res = await consultar('{ categoria { articulos { nombre } } }');

    expect(res.body.extensions.complejidad, 'Sin cantidad: categoria (1) + 10 x 1 = 11.').toBe(11);
  });

  it('también funciona con variables', async () => {
    const res = await consultar('query Pide($n: Int) { categoria { articulos(cantidad: $n) { nombre } } }', { n: 5 });

    expect(res.body.extensions.complejidad, 'Con n = 5: categoria (1) + 5 x 1 = 6.').toBe(6);
  });
});
