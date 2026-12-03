import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { configurar } from './configurar.js';
import { PingGateway } from './ping.gateway.js';

describe('adaptador-ws-nativo', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [PingGateway] }).compile();
    app = moduleRef.createNestApplication();
    configurar(app);
    await app.listen(0, '127.0.0.1');
    const { port } = app.getHttpServer().address();
    url = `ws://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  function hablar(mensaje: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const socket = new WebSocket(url);
      const temporizador = setTimeout(() => {
        socket.terminate();
        reject(new Error('Un cliente WebSocket nativo no obtuvo respuesta: instala el WsAdapter con app.useWebSocketAdapter(new WsAdapter(app)).'));
      }, 1500);
      socket.on('error', () => undefined);
      socket.on('open', () => socket.send(mensaje));
      socket.on('message', (datos) => {
        clearTimeout(temporizador);
        socket.close();
        resolve(datos.toString());
      });
    });
  }

  it('responde a un mensaje { event, data } con otro { event, data }', async () => {
    const respuesta = await hablar(JSON.stringify({ event: 'ping', data: 'hola' }));

    expect(JSON.parse(respuesta), 'Deberías recibir { event: "pong", data: "hola" }.').toEqual({ event: 'pong', data: 'hola' });
  });

  it('usa el texto que envía el cliente', async () => {
    const respuesta = await hablar(JSON.stringify({ event: 'ping', data: 'otra vez' }));

    expect(JSON.parse(respuesta), 'Deberías recibir { event: "pong", data: "otra vez" }.').toEqual({ event: 'pong', data: 'otra vez' });
  });
});
