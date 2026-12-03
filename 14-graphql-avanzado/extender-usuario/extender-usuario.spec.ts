import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ResenasModule } from './resenas.subgrafo.js';

describe('extender-usuario', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [ResenasModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('añade el campo resenas a Usuario', async () => {
    const res = await consultar(
      '{ _entities(representations: [{ __typename: "Usuario", id: "1" }]) { ... on Usuario { id resenas { id estrellas } } } }',
    );

    expect(res.body.errors?.[0]?.message, 'Falla la consulta _entities de este subgrafo.').toBeUndefined();
    expect(res.body.data._entities[0].resenas, 'El usuario 1 escribió r1 (5 estrellas) y r2 (3 estrellas).').toEqual([
      { id: 'r1', estrellas: 5 },
      { id: 'r2', estrellas: 3 },
    ]);
  });

  it('un usuario sin reseñas devuelve una lista vacía', async () => {
    const res = await consultar(
      '{ _entities(representations: [{ __typename: "Usuario", id: "9" }]) { ... on Usuario { resenas { id } } } }',
    );

    expect(res.body.data?._entities?.[0], 'Para el usuario 9 debería existir un objeto: falta @ResolveReference().').toBeTruthy();
    expect(res.body.data._entities[0].resenas, 'El usuario 9 no tiene reseñas: lista vacía, no error.').toEqual([]);
  });
});
