import { ContextId, ContextIdFactory } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PedidoActualService } from './pedido-actual.service.js';

// Exercise: PedidoActualService is request-scoped: Nest creates one instance
// per request and it cannot be obtained with get(). Run the spec, read the
// error and fix servicioDe(). Do not change the tests.
describe('PedidoActualService', () => {
  let moduleRef: TestingModule;

  async function servicioDe(contextId: ContextId): Promise<PedidoActualService> {
    return moduleRef.get(PedidoActualService);
  }

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [PedidoActualService],
    }).compile();
  });

  it('guarda los productos que se agregan en la misma petición', async () => {
    const peticion = ContextIdFactory.create();
    const primero = await servicioDe(peticion);
    primero.agregar('café');
    const segundo = await servicioDe(peticion);
    segundo.agregar('té');

    expect(segundo.productos()).toEqual(['café', 'té']);
  });

  it('cada petición tiene su propio pedido', async () => {
    const deAna = await servicioDe(ContextIdFactory.create());
    const deLuis = await servicioDe(ContextIdFactory.create());
    deAna.agregar('café');

    expect(deLuis.productos()).toEqual([]);
    expect(deAna.productos()).toEqual(['café']);
  });
});
