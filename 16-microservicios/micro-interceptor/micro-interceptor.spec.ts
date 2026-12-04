import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SaludosController } from './envoltorio.js';

describe('micro-interceptor', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [SaludosController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 }, logger: false });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  it('envuelve la respuesta con los datos y el patrón', async () => {
    expect(await lastValueFrom(client.send('saludar', 'Ana')), 'La respuesta debería ser { datos, patron }.').toEqual({
      datos: 'hola Ana',
      patron: 'saludar',
    });
  });

  it('el patrón es el del mensaje que llegó, no uno fijo', async () => {
    expect(await lastValueFrom(client.send('contar', 3)), 'Con otro patrón, "patron" debería cambiar.').toEqual({
      datos: [1, 2, 3],
      patron: 'contar',
    });
  });
});
