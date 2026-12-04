import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('campo-calculado', () => {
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

  it('el pedido tiene un campo total', async () => {
    const res = await consulta('{ pedido { unidades precioUnitario total } }');

    expect(res.body.errors?.[0]?.message, 'Pedido debería tener un campo total: añade un método con @ResolveField al resolutor.').toBeUndefined();
    expect(res.body.data.pedido, 'total debería valer unidades * precioUnitario (3 * 2.5 = 7.5).').toEqual({
      unidades: 3,
      precioUnitario: 2.5,
      total: 7.5,
    });
  });

  it('total es un Float no nulo', async () => {
    const res = await consulta('{ __type(name: "Pedido") { fields { name type { kind ofType { name } } } } }');
    const campo = res.body.data.__type.fields.find((f: { name: string }) => f.name === 'total');

    expect(campo?.type, 'total debería ser Float! (usa @ResolveField(() => Float)).').toEqual({ kind: 'NON_NULL', ofType: { name: 'Float' } });
  });
});
