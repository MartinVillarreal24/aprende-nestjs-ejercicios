import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('consulta-por-id', () => {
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

  it('planta(id) devuelve la planta pedida', async () => {
    const res = await consulta('{ planta(id: "2") { id nombre } }');

    expect(res.body.errors?.[0]?.message, 'planta debería aceptar un argumento id: añade @Args("id") al parámetro.').toBeUndefined();
    expect(res.body.data.planta, 'planta(id: "2") debería devolver { id: "2", nombre: "Menta" }.').toEqual({ id: '2', nombre: 'Menta' });
  });

  it('un id desconocido da null, sin error', async () => {
    const res = await consulta('{ planta(id: "99") { nombre } }');

    expect(res.body.errors?.[0]?.message, 'Un id desconocido debería dar null, no un error: marca la consulta con { nullable: true }.').toBeUndefined();
    expect(res.body.data).toEqual({ planta: null });
  });

  it('el argumento es de tipo ID!', async () => {
    const res = await consulta('{ __schema { queryType { fields { name args { name type { kind ofType { name } } } } } } }');
    const campo = res.body.data.__schema.queryType.fields.find((f: { name: string }) => f.name === 'planta');

    expect(campo.args[0]?.type, 'El argumento id debería ser ID! (indica { type: () => ID } en @Args).').toEqual({ kind: 'NON_NULL', ofType: { name: 'ID' } });
  });
});
