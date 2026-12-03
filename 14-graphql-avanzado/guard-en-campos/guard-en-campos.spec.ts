import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('guard-en-campos', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string, cabeceras: Record<string, string> = {}) =>
    request(app.getHttpServer()).post('/graphql').set(cabeceras).send({ query });

  it('un campo calculado con guard rechaza a quien no es admin', async () => {
    const res = await consultar('{ producto { nombre costo } }');

    expect(
      res.body.data?.producto?.costo,
      'El costo es privado: sin x-rol: admin no debería llegar. ¿El guard se ejecuta en los campos calculados?',
    ).toBeNull();
    expect(res.body.errors?.[0]?.message, 'El guard debería responder "Forbidden resource".').toBe('Forbidden resource');
  });

  it('un admin sí lo ve', async () => {
    const res = await consultar('{ producto { costo } }', { 'x-rol': 'admin' });

    expect(res.body.data.producto.costo).toBe(18);
  });

  it('los campos públicos no se ven afectados', async () => {
    const res = await consultar('{ producto { nombre precio } }');

    expect(res.body.data.producto).toEqual({ nombre: 'Lámpara', precio: 30 });
  });
});
