import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('union-busqueda', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('la búsqueda mezcla productos y categorías', async () => {
    const res = await consulta('{ buscar(texto: "taza") { __typename ... on Producto { nombre precio } ... on Categoria { titulo } } }');

    expect(res.body.errors?.[0]?.message, 'buscar debería devolver una unión de Producto y Categoria (createUnionType).').toBeUndefined();
    expect(res.body.data.buscar, 'Debería haber un producto y una categoría, cada uno con su tipo.').toEqual([
      { __typename: 'Producto', nombre: 'Taza azul', precio: 9 },
      { __typename: 'Categoria', titulo: 'Tazas' },
    ]);
  });

  it('la unión se llama Resultado y reúne los dos tipos', async () => {
    const res = await consulta('{ __type(name: "Resultado") { kind possibleTypes { name } } }');

    expect(res.body.data.__type, 'Debería existir una unión llamada Resultado con Producto y Categoria.').toEqual({
      kind: 'UNION',
      possibleTypes: [{ name: 'Producto' }, { name: 'Categoria' }],
    });
  });
});
