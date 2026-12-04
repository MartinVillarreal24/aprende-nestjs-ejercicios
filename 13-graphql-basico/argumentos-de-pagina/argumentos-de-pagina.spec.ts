import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('argumentos-de-pagina', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const detalle = (error as { details?: Error[] }).details?.[0]?.message ?? (error as Error).message;
      expect.fail(`La aplicación no arrancó (${detalle}). Marca PaginaArgs con @ArgsType() y declara cada propiedad con @Field.`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  const consulta = (query: string) => request(app.getHttpServer()).post('/graphql').send({ query });

  it('sin argumentos usa los valores por defecto', async () => {
    const res = await consulta('{ animales }');

    expect(res.body.data?.animales, '{ animales } debería devolver los tres primeros: gato, perro, loro (saltar 0, limite 3).').toEqual(['gato', 'perro', 'loro']);
  });

  it('acepta saltar y limite', async () => {
    const res = await consulta('{ animales(saltar: 2, limite: 2) }');

    expect(res.body.data?.animales, 'animales(saltar: 2, limite: 2) debería devolver loro y conejo.').toEqual(['loro', 'conejo']);
  });

  it('el esquema declara los valores por defecto', async () => {
    const res = await consulta('{ __schema { queryType { fields { name args { name defaultValue } } } } }');
    const campo = res.body.data.__schema.queryType.fields.find((f: { name: string }) => f.name === 'animales');

    expect(campo.args, 'Los argumentos deberían ser saltar (por defecto 0) y limite (por defecto 3).').toEqual([
      { name: 'saltar', defaultValue: '0' },
      { name: 'limite', defaultValue: '3' },
    ]);
  });
});
