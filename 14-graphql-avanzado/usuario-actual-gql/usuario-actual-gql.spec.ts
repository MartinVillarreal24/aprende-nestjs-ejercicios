import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('usuario-actual-gql', () => {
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

  it('el decorador entrega el usuario que dejó el guard', async () => {
    const res = await consultar('{ saludo }', { 'x-usuario': 'Ana' });

    expect(res.body.errors, 'La consulta no debería fallar: @UsuarioActual() debería devolver req.user.').toBeUndefined();
    expect(res.body.data.saludo, 'El saludo debería ser "Hola, Ana".').toBe('Hola, Ana');
  });

  it('sin usuario, el guard rechaza la consulta', async () => {
    const res = await consultar('{ saludo }');

    expect(res.body.errors?.[0]?.message).toBe('Falta la cabecera x-usuario');
  });
});
