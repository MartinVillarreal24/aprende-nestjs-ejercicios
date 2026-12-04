import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BovedaController } from './guard.js';

describe('micro-guard', () => {
  let app: INestMicroservice;
  let port: number;
  const clientes: ClientProxy[] = [];

  const cliente = (token?: string) => {
    const c = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
    if (token !== undefined) {
      c.setOnDispatchHook((paquete) => {
        paquete.metadata = { 'x-token': token };
      });
    }
    clientes.push(c);
    return c;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [BovedaController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 }, logger: false });
    await app.listen();
    port = (app.unwrap<Server>().address() as AddressInfo).port;
  });

  afterAll(async () => {
    await Promise.all(clientes.map((c) => c.close()));
    await app.close();
  });

  it('deja pasar el mensaje con el token correcto', async () => {
    expect(await lastValueFrom(cliente('secreto').send('abrir', 1)), 'Con el token "secreto" deberías abrir la bóveda.').toBe('contenido de la bóveda');
  });

  it('rechaza un token incorrecto con "Forbidden resource"', async () => {
    const error = await lastValueFrom(cliente('otro').send('abrir', 1)).then(() => expect.fail('Un token incorrecto no debería pasar.'), (e) => e);
    expect(error, 'Un guard que devuelve false produce un error con el mensaje "Forbidden resource".').toEqual({ status: 'error', message: 'Forbidden resource' });
  });

  it('rechaza un mensaje sin token', async () => {
    const error = await lastValueFrom(cliente().send('abrir', 1)).then(() => expect.fail('Sin token no debería pasar.'), (e) => e);
    expect(error, 'Sin metadatos el guard no debe fallar con una excepción: debe devolver false.').toEqual({ status: 'error', message: 'Forbidden resource' });
  });
});
