import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('interfaz-publicacion', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const detalle = (error as { details?: Error[] }).details?.[0]?.message ?? (error as Error).message;
      expect.fail(`La aplicación no arrancó (${detalle}). Publicacion debería ser una interfaz de GraphQL: decórala con @InterfaceType().`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('cada elemento del catálogo conoce su tipo concreto', async () => {
    const res = await consulta('{ catalogo { __typename id titulo } }');

    expect(res.body.errors?.[0]?.message, 'La interfaz necesita resolveType para saber si cada objeto es un Libro o un Podcast.').toBeUndefined();
    expect(res.body.data.catalogo.map((p: { __typename: string }) => p.__typename)).toEqual(['Libro', 'Podcast']);
  });

  it('los fragmentos piden los campos de cada tipo', async () => {
    const res = await consulta('{ catalogo { titulo ... on Libro { paginas } ... on Podcast { minutos } } }');

    expect(res.body.data?.catalogo, 'Libro debería dar páginas y Podcast, minutos.').toEqual([
      { titulo: 'Rayuela', paginas: 600 },
      { titulo: 'Cocina sonora', minutos: 45 },
    ]);
  });

  it('el esquema declara que Libro implementa Publicacion', async () => {
    const res = await consulta('{ __type(name: "Libro") { interfaces { name } } }');

    expect(res.body.data.__type.interfaces, 'Libro debería implementar la interfaz Publicacion: usa implements en @ObjectType.').toEqual([{ name: 'Publicacion' }]);
  });
});
