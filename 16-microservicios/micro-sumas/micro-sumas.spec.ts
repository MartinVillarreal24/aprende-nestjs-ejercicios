import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CalculadoraController } from './calculadora.controller.js';

describe('micro-sumas', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [CalculadoraController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  async function pedir(pattern: object, datos: number[]): Promise<number> {
    try {
      return await lastValueFrom(client.send<number>(pattern, datos));
    } catch (error) {
      return expect.fail(`El servicio no respondió a ${JSON.stringify(pattern)}: ${JSON.stringify(error)}. ¿Pusiste @MessagePattern con ese patrón exacto?`);
    }
  }

  it('suma los números con el patrón { cmd: "sumar" }', async () => {
    expect(await pedir({ cmd: 'sumar' }, [1, 2, 3]), 'La suma de [1, 2, 3] debería ser 6.').toBe(6);
    expect(await pedir({ cmd: 'sumar' }, []), 'La suma de una lista vacía debería ser 0.').toBe(0);
  });

  it('multiplica los números con el patrón { cmd: "multiplicar" }', async () => {
    expect(await pedir({ cmd: 'multiplicar' }, [2, 3, 4]), 'El producto de [2, 3, 4] debería ser 24.').toBe(24);
  });
});
