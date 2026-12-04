import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('pagina-generica', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const detalle = (error as { details?: Error[] }).details?.[0]?.message ?? (error as Error).message;
      expect.fail(`La aplicación no arrancó (${detalle}). La clase que devuelve Paginado necesita @ObjectType({ isAbstract: true }) y campos con @Field.`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('la página de libros tiene elementos y total', async () => {
    const res = await consulta('{ libros { total elementos { titulo } } }');

    expect(res.body.data?.libros, 'libros debería devolver { total: 40, elementos: [Rayuela, Ficciones] }.').toEqual({
      total: 40,
      elementos: [{ titulo: 'Rayuela' }, { titulo: 'Ficciones' }],
    });
  });

  it('la misma fábrica sirve para otro tipo', async () => {
    const res = await consulta('{ socios { total elementos { nombre } } }');

    expect(res.body.data?.socios, 'socios debería devolver { total: 1, elementos: [{ nombre: "Irene" }] }.').toEqual({
      total: 1,
      elementos: [{ nombre: 'Irene' }],
    });
  });

  it('elementos es una lista del tipo recibido', async () => {
    const res = await consulta('{ __type(name: "PaginaDeSocios") { fields { name type { kind ofType { kind ofType { kind ofType { name } } } } } } }');
    const elementos = res.body.data.__type.fields.find((f: { name: string }) => f.name === 'elementos');

    expect(elementos.type.ofType.ofType.ofType.name, 'elementos de PaginaDeSocios debería ser una lista de Socio.').toBe('Socio');
  });
});
