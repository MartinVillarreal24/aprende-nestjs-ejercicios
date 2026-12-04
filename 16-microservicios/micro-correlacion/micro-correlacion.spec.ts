import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RastreoController, prepararCliente } from './correlacion.js';

describe('micro-correlacion', () => {
  let app: INestMicroservice;
  let port: number;
  const clientes: ClientProxy[] = [];

  const nuevoCliente = () => {
    const c = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
    clientes.push(c);
    return c;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [RastreoController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await app.listen();
    port = (app.unwrap<Server>().address() as AddressInfo).port;
  });

  afterAll(async () => {
    await Promise.all(clientes.map((c) => c.close()));
    await app.close();
  });

  it('el manejador devuelve el identificador que viajó en los metadatos', async () => {
    const cliente = nuevoCliente();
    prepararCliente(cliente, 'abc-123');
    const respuesta = await lastValueFrom(cliente.send<string>('quien', 1));
    expect(respuesta, 'El mensaje debería llevar el metadato x-correlation-id con el valor "abc-123".').toBe('abc-123');
  });

  it('el gancho se aplica a todos los mensajes del cliente', async () => {
    const cliente = nuevoCliente();
    prepararCliente(cliente, 'otro-id');
    const primera = await lastValueFrom(cliente.send<string>('quien', 1));
    const segunda = await lastValueFrom(cliente.send<string>('quien', 2));
    expect([primera, segunda], 'Los dos mensajes deberían llevar el identificador.').toEqual(['otro-id', 'otro-id']);
  });

  it('sin gancho responde "sin-id"', async () => {
    const respuesta = await lastValueFrom(nuevoCliente().send<string>('quien', 1));
    expect(respuesta, 'Un cliente sin gancho no envía metadatos: el manejador debería responder "sin-id".').toBe('sin-id');
  });
});
