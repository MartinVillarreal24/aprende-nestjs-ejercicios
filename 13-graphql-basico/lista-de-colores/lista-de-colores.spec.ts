import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('lista-de-colores', () => {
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

  it('colores devuelve la lista', async () => {
    const res = await consulta('{ colores }');

    expect(res.body.errors?.[0]?.message, 'colores devuelve un arreglo: su tipo en GraphQL debería ser una lista, [String].').toBeUndefined();
    expect(res.body.data?.colores, '{ colores } debería devolver ["rojo", "verde", "azul"].').toEqual(['rojo', 'verde', 'azul']);
  });

  it('anio devuelve un número entero', async () => {
    const res = await consulta('{ anio }');

    expect(res.body.errors?.[0]?.message, 'anio devuelve un número entero: usa el tipo Int de @nestjs/graphql.').toBeUndefined();
    expect(res.body.data?.anio, '{ anio } debería devolver 2026 como número.').toBe(2026);
  });
});
