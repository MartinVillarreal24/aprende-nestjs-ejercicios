import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CuentaController } from './cuenta.js';

describe('micro-error-de-negocio', () => {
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

  const retirar = (monto: number) => lastValueFrom(client.send<{ saldo: number }>('retirar', monto));

  it('deja retirar mientras haya saldo', async () => {
    expect(await retirar(30), 'Retirar 30 de 100 debería dejar un saldo de 70.').toEqual({ saldo: 70 });
  });

  it('rechaza retirar más de lo que hay con un error de negocio con forma de objeto', async () => {
    const error = await retirar(500).then(
      () => expect.fail('Retirar 500 con saldo 70 debería fallar.'),
      (e) => e,
    );
    expect(error, 'El error debería ser el objeto { codigo, saldo } que lleva la RpcException.').toEqual({
      codigo: 'SALDO_INSUFICIENTE',
      saldo: 70,
    });
  });

  it('un rechazo no cambia el saldo', async () => {
    await retirar(500).catch(() => undefined);
    expect(await retirar(10), 'Después de un rechazo el saldo sigue siendo 70, así que al retirar 10 queda 60.').toEqual({ saldo: 60 });
  });
});
