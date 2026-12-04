import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DemoController } from './filtro.js';

describe('micro-filtro', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [DemoController] }).compile();
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 }, logger: false });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  const fallo = (pattern: string) =>
    lastValueFrom(client.send(pattern, 1)).then(
      () => expect.fail(`El patrón "${pattern}" debería fallar.`),
      (error) => error,
    );

  it('una RpcException con texto llega como { codigo: "ERROR", mensaje }', async () => {
    expect(await fallo('texto'), 'Con un texto, el código es "ERROR" y el mensaje es ese texto.').toEqual({
      codigo: 'ERROR',
      mensaje: 'Credenciales inválidas',
    });
  });

  it('una RpcException con objeto conserva su código y su mensaje', async () => {
    expect(await fallo('objeto'), 'Con un objeto, el código y el mensaje del objeto se conservan.').toEqual({
      codigo: 'SIN_STOCK',
      mensaje: 'No quedan unidades',
    });
  });

  it('cualquier otro error se esconde detrás de un mensaje genérico', async () => {
    const error = await fallo('roto');
    expect(error, 'Un error inesperado debería llegar como { codigo: "INTERNO", mensaje: "Algo salió mal" }.').toEqual({
      codigo: 'INTERNO',
      mensaje: 'Algo salió mal',
    });
    expect(JSON.stringify(error), 'No filtres detalles internos (la dirección de la base de datos) a quien llama.').not.toContain('10.0.0.5');
  });
});
