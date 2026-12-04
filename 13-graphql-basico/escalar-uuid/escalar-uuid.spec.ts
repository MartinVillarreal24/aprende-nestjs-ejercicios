import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('escalar-uuid', () => {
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

  it('un UUID válido encuentra el pedido', async () => {
    const res = await consulta('{ pedido(id: "6f1c1b6e-3b5a-4d5e-9d57-2f5a3f9a7c10") { id cliente } }');

    expect(res.body.data?.pedido, 'El pedido con ese UUID debería devolverse.').toEqual({ id: '6f1c1b6e-3b5a-4d5e-9d57-2f5a3f9a7c10', cliente: 'Noelia' });
  });

  it('un texto que no es UUID se rechaza antes del resolutor', async () => {
    const res = await consulta('{ pedido(id: "123") { cliente } }');

    expect(res.body.errors?.[0]?.extensions?.code, 'Un id "123" no es un UUID: el argumento debería usar el escalar GraphQLUUID y GraphQL lo rechaza.').toBe('GRAPHQL_VALIDATION_FAILED');
  });

  it('el campo id del tipo es UUID', async () => {
    const res = await consulta('{ __type(name: "Pedido") { fields { name type { ofType { name } } } } }');
    const id = res.body.data.__type.fields.find((f: { name: string }) => f.name === 'id');

    expect(id.type.ofType.name, 'El campo id de Pedido debería ser de tipo UUID!.').toBe('UUID');
  });
});
