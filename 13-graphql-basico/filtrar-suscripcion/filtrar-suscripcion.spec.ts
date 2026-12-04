import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { createClient } from 'graphql-ws';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('filtrar-suscripcion', () => {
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

  const enviar = (sala: string, texto: string) =>
    request(app.getHttpServer()).post('/graphql').send({ query: `mutation { enviar(sala: "${sala}", texto: "${texto}") { sala } }` });

  it('solo llegan los mensajes de la sala pedida', async () => {
    const cliente = createClient({ url, webSocketImpl: WebSocket, retryAttempts: 0 });
    const recibidos: Array<{ sala: string; texto: string }> = [];
    const lector = (async () => {
      for await (const evento of cliente.iterate({
        query: 'subscription Sala($sala: String!) { mensajeNuevo(sala: $sala) { sala texto } }',
        variables: { sala: 'cocina' },
      })) {
        recibidos.push((evento.data as { mensajeNuevo: { sala: string; texto: string } }).mensajeNuevo);
      }
    })();

    // The subscription is registered a moment after the client connects: probe the right room until something arrives
    for (let intento = 0; intento < 60 && recibidos.length === 0; intento++) {
      await enviar('cocina', 'sonda');
      await new Promise((resolver) => setTimeout(resolver, 50));
    }
    // Now it is active: one message for another room, then a closing marker for the right one
    await enviar('jardin', 'Para el jardín');
    await enviar('cocina', 'fin');
    for (let intento = 0; intento < 60 && !recibidos.some((mensaje) => mensaje.texto === 'fin'); intento++) {
      await new Promise((resolver) => setTimeout(resolver, 50));
    }
    await cliente.dispose();
    await lector;

    expect(recibidos.some((mensaje) => mensaje.texto === 'fin'), 'No llegó ningún mensaje de la sala "cocina".').toBe(true);
    expect(
      recibidos.filter((mensaje) => mensaje.sala !== 'cocina'),
      'Llegó un mensaje de otra sala: añade una función filter que compare la sala del mensaje con la del argumento.',
    ).toEqual([]);
  }, 10_000);
});
