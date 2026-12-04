import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('fecha-como-timestamp', () => {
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

  it('creada sigue siendo un texto ISO', async () => {
    const res = await consulta('{ suscripcion { creada } }');

    expect(res.body.data?.suscripcion.creada, 'creada debería seguir siendo un texto ISO: no la cambies.').toBe('2026-01-01T00:00:00.000Z');
  });

  it('vence es un número de milisegundos', async () => {
    const res = await consulta('{ suscripcion { vence } }');

    expect(res.body.data?.suscripcion.vence, 'vence debería ser el número 1798761600000 (milisegundos desde 1970): usa el escalar GraphQLTimestamp en su @Field.').toBe(1798761600000);
  });

  it('el tipo de vence en el esquema es Timestamp', async () => {
    const res = await consulta('{ __type(name: "Suscripcion") { fields { name type { ofType { name } } } } }');
    const vence = res.body.data.__type.fields.find((f: { name: string }) => f.name === 'vence');

    expect(vence.type.ofType.name, 'El campo vence debería ser de tipo Timestamp!.').toBe('Timestamp');
  });
});
