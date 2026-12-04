import { Controller, type INestMicroservice } from '@nestjs/common';
import { MessagePattern, Payload, Transport } from '@nestjs/microservices';
import { Test, type TestingModule } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PreciosService, crearModulo } from './precios.js';

@Controller()
class CatalogoFalso {
  @MessagePattern({ cmd: 'precio' })
  precio(@Payload() id: number): number {
    return id * 10;
  }
}

describe('micro-precios', () => {
  let catalogo: INestMicroservice;
  let modulo: TestingModule;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ controllers: [CatalogoFalso] }).compile();
    catalogo = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await catalogo.listen();
    const { port } = catalogo.unwrap<Server>().address() as AddressInfo;
    try {
      modulo = await Test.createTestingModule({ imports: [crearModulo(port)] }).compile();
    } catch (error) {
      expect.fail(`El módulo no arrancó: ${(error as Error).message.split('\n')[0]}. ¿Registraste el cliente con el nombre CATALOGO?`);
    }
  });

  afterAll(async () => {
    await modulo?.close();
    await catalogo?.close();
  });

  it('pide el precio al servicio del catálogo', async () => {
    const precios = modulo.get(PreciosService);
    expect(await precios.precioDe(4), 'El catálogo falso responde id * 10: el precio del producto 4 debería ser 40.').toBe(40);
    expect(await precios.precioDe(7), 'Una segunda llamada debería reutilizar el cliente y responder 70.').toBe(70);
  });
});
