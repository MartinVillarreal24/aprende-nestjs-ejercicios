import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { UsuariosModule } from './usuarios.subgrafo.js';

describe('entidad-de-usuarios', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [UsuariosModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consultar = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('el subgrafo declara Usuario como entidad con clave id', async () => {
    const res = await consultar('{ _service { sdl } }');

    expect(
      res.body.data?._service?.sdl,
      'El SDL del subgrafo debería contener type Usuario @key(fields: "id").',
    ).toContain('type Usuario @key(fields: "id")');
  });

  it('el gateway puede pedir un usuario por su referencia', async () => {
    const res = await consultar(
      '{ _entities(representations: [{ __typename: "Usuario", id: "2" }]) { ... on Usuario { id nombre } } }',
    );

    expect(res.body.errors, 'La consulta _entities no debería fallar: falta @key o @ResolveReference.').toBeUndefined();
    expect(res.body.data._entities, 'Debería devolver al usuario 2: Beto.').toEqual([{ id: '2', nombre: 'Beto' }]);
  });
});
