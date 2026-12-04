import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { createClient } from 'graphql-ws';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';

describe('autenticar-suscripcion', () => {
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

  // Resolves with the close code the server used when it ended the connection, or 'conectado' if it stayed open
  const intentar = (connectionParams?: Record<string, unknown>) =>
    new Promise<number | 'conectado'>((resolver) => {
      const cliente = createClient({ url, webSocketImpl: WebSocket, retryAttempts: 0, lazy: false, connectionParams });
      cliente.on('connected', () => {
        resolver('conectado');
        void cliente.dispose();
      });
      cliente.on('closed', (evento) => {
        resolver((evento as { code: number }).code);
        void cliente.dispose();
      });
    });

  it('rechaza a quien no envía token', async () => {
    const resultado = await intentar();

    expect(resultado, 'Sin token la conexión debería cerrarse con el código 4403: onConnect debe devolver false.').toBe(4403);
  });

  it('rechaza un token incorrecto', async () => {
    const resultado = await intentar({ token: 'otro' });

    expect(resultado, 'Con un token incorrecto la conexión debería cerrarse con el código 4403.').toBe(4403);
  });

  it('acepta el token correcto', async () => {
    const resultado = await intentar({ token: 'abierto' });

    expect(resultado, 'Con { token: "abierto" } la conexión debería quedar abierta.').toBe('conectado');
  });
});
