import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { firstValueFrom, lastValueFrom, toArray } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CuentaController } from './cuenta.controller.js';

describe('micro-cuenta', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [CuentaController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  it('envía cada número como un valor distinto del stream', async () => {
    const valores = await lastValueFrom(client.send<number>('cuenta', { desde: 3 }).pipe(toArray()));
    expect(valores, 'Con { desde: 3 } el cliente debería recibir 3, 2 y 1 como tres valores.').toEqual([3, 2, 1]);
  });

  it('el primer valor llega primero', async () => {
    const primero = await firstValueFrom(client.send<number>('cuenta', { desde: 5 }));
    expect(primero, 'El primer valor del stream debería ser el número de partida.').toBe(5);
  });

  it('con { desde: 1 } solo envía un valor', async () => {
    const valores = await lastValueFrom(client.send<number>('cuenta', { desde: 1 }).pipe(toArray()));
    expect(valores).toEqual([1]);
  });
});
