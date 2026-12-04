import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { createClient } from 'graphql-ws';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('suscripcion-con-resolve', () => {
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

  it('el cliente recibe el texto con la unidad', async () => {
    const cliente = createClient({ url, webSocketImpl: WebSocket, retryAttempts: 0 });
    const iterador = cliente.iterate({ query: 'subscription { temperatura }' })[Symbol.asyncIterator]();
    let evento: IteratorResult<unknown> | undefined;
    const primero = iterador.next().then((valor) => (evento = valor));

    for (let intento = 0; intento < 60 && !evento; intento++) {
      await request(app.getHttpServer()).post('/graphql').send({ query: 'mutation { medir(grados: 21.5) }' });
      await new Promise((resolver) => setTimeout(resolver, 50));
    }
    await primero;
    await cliente.dispose();

    expect(
      evento?.value,
      'El cliente debería recibir { data: { temperatura: "21.5 °C" } }: usa la opción resolve para convertir el número en texto.',
    ).toEqual({ data: { temperatura: '21.5 °C' } });
  }, 10_000);
});
