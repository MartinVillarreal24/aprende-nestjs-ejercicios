import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type Socket, io } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AdaptadorConRuta } from './adaptador.js';
import { SaludoGateway } from './saludo.gateway.js';

describe('ruta-propia-de-sockets', () => {
  let app: INestApplication;
  let url: string;
  const abiertos: Socket[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ providers: [SaludoGateway] }).compile();
    app = moduleRef.createNestApplication();
    app.useWebSocketAdapter(new AdaptadorConRuta(app));
    await app.listen(0, '127.0.0.1');
    const { port } = app.getHttpServer().address();
    url = `http://127.0.0.1:${port}`;
  });

  afterEach(() => {
    abiertos.splice(0).forEach((socket) => socket.close());
  });

  afterAll(async () => {
    await app.close();
  });

  function conectar(path?: string): Promise<{ socket: Socket; conectado: boolean }> {
    const socket = io(url, { forceNew: true, reconnection: false, timeout: 800, transports: ['polling'], ...(path ? { path } : {}) });
    abiertos.push(socket);
    return new Promise((resolve) => {
      socket.on('connect', () => resolve({ socket, conectado: true }));
      socket.on('connect_error', () => resolve({ socket, conectado: false }));
    });
  }

  it('atiende en la ruta /tiempo-real', async () => {
    const { socket, conectado } = await conectar('/tiempo-real');

    expect(conectado, 'Un cliente con path "/tiempo-real" debería poder conectarse: añade la opción path en createIOServer.').toBe(true);
    expect(await socket.emitWithAck('hola'), 'El evento "hola" debería responder igual que siempre.').toBe('hola desde la ruta propia');
  });

  it('ya no atiende en la ruta por defecto /socket.io', async () => {
    const { conectado } = await conectar();

    expect(conectado, 'La ruta por defecto /socket.io debería dejar de funcionar.').toBe(false);
  });
});
