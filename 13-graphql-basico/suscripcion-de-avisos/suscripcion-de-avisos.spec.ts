import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { createClient } from 'graphql-ws';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('suscripcion-de-avisos', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0);
    url = `${(await app.getUrl()).replace('http', 'ws')}/graphql`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('el esquema tiene la suscripción avisoNuevo', async () => {
    const res = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ __schema { subscriptionType { fields { name } } } }' });

    expect(
      res.body.data?.__schema?.subscriptionType?.fields?.map((f: { name: string }) => f.name),
      'El esquema debería tener una suscripción avisoNuevo: declárala con @Subscription(() => Aviso).',
    ).toEqual(['avisoNuevo']);
  });

  it('un cliente recibe el aviso publicado por una mutación', async () => {
    const cliente = createClient({ url, webSocketImpl: WebSocket, retryAttempts: 0 });
    const iterador = cliente.iterate({ query: 'subscription { avisoNuevo { texto } }' })[Symbol.asyncIterator]();
    let evento: IteratorResult<unknown> | undefined;
    const primero = iterador.next().then((valor) => (evento = valor));

    // The subscription is registered a moment after the client connects: publish until the first event arrives
    for (let intento = 0; intento < 60 && !evento; intento++) {
      await request(app.getHttpServer()).post('/graphql').send({ query: 'mutation { publicarAviso(texto: "Hay pan") { texto } }' });
      await new Promise((resolver) => setTimeout(resolver, 50));
    }
    await primero;
    await cliente.dispose();

    expect(evento?.value, 'El cliente debería recibir { data: { avisoNuevo: { texto: "Hay pan" } } }.').toEqual({
      data: { avisoNuevo: { texto: 'Hay pan' } },
    });
  }, 10_000);
});
