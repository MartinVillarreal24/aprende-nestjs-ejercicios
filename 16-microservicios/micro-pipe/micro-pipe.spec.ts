import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DobleController } from './pipe.js';

describe('micro-pipe', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [DobleController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 }, logger: false });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  const doble = (valor: unknown) => lastValueFrom(client.send('doble', valor));
  const fallo = (valor: unknown) => doble(valor).then(() => expect.fail(`El valor ${JSON.stringify(valor)} debería rechazarse.`), (e) => e);

  it('deja pasar los enteros positivos', async () => {
    expect(await doble(21), 'Un entero positivo debería llegar al manejador y devolver el doble.').toBe(42);
  });

  it.each([['hola'], [0], [-3], [2.5]])('rechaza %j con un error de negocio', async (valor) => {
    expect(await fallo(valor), 'El pipe debería lanzar RpcException con { codigo: "DATO_INVALIDO", recibido }.').toEqual({
      codigo: 'DATO_INVALIDO',
      recibido: valor,
    });
  });
});
