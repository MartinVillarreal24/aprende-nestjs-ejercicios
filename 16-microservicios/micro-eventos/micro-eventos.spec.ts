import type { INestMicroservice } from '@nestjs/common';
import { type ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import type { AddressInfo, Server } from 'node:net';
import { lastValueFrom } from 'rxjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PedidosController, Registro } from './pedidos.js';

describe('micro-eventos', () => {
  let app: INestMicroservice;
  let client: ClientProxy;
  let registro: Registro;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PedidosController],
      providers: [Registro],
    }).compile();
    registro = moduleRef.get(Registro);
    app = moduleRef.createNestMicroservice({ transport: Transport.TCP, options: { host: '127.0.0.1', port: 0 } });
    await app.listen();
    const { port } = app.unwrap<Server>().address() as AddressInfo;
    client = ClientProxyFactory.create({ transport: Transport.TCP, options: { host: '127.0.0.1', port } });
  });

  afterAll(async () => {
    await client.close();
    await app.close();
  });

  it('usa dos manejadores distintos para el mismo evento', () => {
    const prototipo = PedidosController.prototype as unknown as Record<string, unknown>;
    const manejadores = Object.getOwnPropertyNames(prototipo).filter((nombre) => {
      const metodo = prototipo[nombre];
      return typeof metodo === 'function' && (Reflect.getMetadata('microservices:pattern', metodo) ?? []).includes('pedido.creado');
    });
    expect(manejadores.length, 'El enunciado pide dos manejadores de "pedido.creado": uno que guarde el id y otro que sume el total.').toBe(2);
  });

  it('guarda el id y suma el total cuando llega el evento', async () => {
    await lastValueFrom(client.emit('pedido.creado', { id: 7, total: 30 }), { defaultValue: undefined });
    await lastValueFrom(client.emit('pedido.creado', { id: 8, total: 12 }), { defaultValue: undefined });
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(registro.pedidos, 'Un manejador de "pedido.creado" debería guardar el id de cada pedido.').toEqual([7, 8]);
    expect(registro.facturado, 'Otro manejador del mismo evento debería sumar los totales (30 + 12).').toBe(42);
  });
});
