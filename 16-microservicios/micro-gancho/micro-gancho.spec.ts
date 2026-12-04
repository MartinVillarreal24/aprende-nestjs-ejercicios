import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PeticionController, instalarGancho } from './gancho.js';

describe('micro-gancho', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [PeticionController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 }, logger: false });
    instalarGancho(app);
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  it('cada mensaje ve su propio identificador dentro del manejador', async () => {
    const primero = await lastValueFrom(client.send<number | undefined>('mi-id', 0));
    const segundo = await lastValueFrom(client.send<number | undefined>('mi-id', 0));
    const tercero = await lastValueFrom(client.send<number | undefined>('mi-id', 0));
    expect([primero, segundo, tercero], 'El gancho debería numerar los mensajes 1, 2, 3 y guardarlo en el AsyncLocalStorage.').toEqual([1, 2, 3]);
  });

  it('los mensajes simultáneos no mezclan sus identificadores', async () => {
    const resultados = await Promise.all([1, 2, 3, 4].map(() => lastValueFrom(client.send<number | undefined>('mi-id', 0))));
    expect(new Set(resultados).size, 'Cuatro mensajes en paralelo deberían recibir cuatro identificadores distintos.').toBe(4);
  });
});
