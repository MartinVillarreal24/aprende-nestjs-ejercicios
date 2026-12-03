import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('costo-por-campo', () => {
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

  it('un campo normal cuesta 1', async () => {
    const res = await consultar('{ productos { nombre precio } }');

    expect(res.body.extensions.complejidad, 'productos (1) + nombre (1) + precio (1) deberían sumar 3.').toBe(3);
  });

  it('existencias cuesta 8', async () => {
    const res = await consultar('{ productos { nombre existencias } }');

    expect(
      res.body.extensions.complejidad,
      'productos (1) + nombre (1) + existencias (8) deberían sumar 10: pon complexity: 8 en existencias.',
    ).toBe(10);
  });
});
