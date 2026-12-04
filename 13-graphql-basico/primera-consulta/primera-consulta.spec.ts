import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('primera-consulta', () => {
  let app: INestApplication;

  beforeAll(async () => {
    try {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    } catch (error) {
      const detalle = (error as { details?: Error[] }).details?.[0]?.message ?? (error as Error).message;
      expect.fail(`La aplicación no arrancó (${detalle}). Un esquema necesita al menos una consulta: añade @Query(() => String) al método saludo.`);
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  it('responde a { saludo }', async () => {
    const res = await request(app.getHttpServer()).post('/graphql').send({ query: '{ saludo }' });

    expect(res.body, 'La consulta { saludo } debería devolver { data: { saludo: "¡Hola, GraphQL!" } }.').toEqual({
      data: { saludo: '¡Hola, GraphQL!' },
    });
  });

  it('el esquema declara saludo como texto no nulo', async () => {
    const res = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ __schema { queryType { fields { name type { kind ofType { name } } } } } }' });
    const campo = res.body.data?.__schema?.queryType?.fields?.find((f: { name: string }) => f.name === 'saludo');

    expect(campo?.type, 'saludo debería ser String! (usa () => String como tipo).').toEqual({ kind: 'NON_NULL', ofType: { name: 'String' } });
  });
});
