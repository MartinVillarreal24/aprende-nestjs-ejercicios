import { ContextId, ContextIdFactory } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PedidoActualService } from './pedido-actual.service.js';

// PedidoActualService tiene ámbito de petición: Nest crea una instancia por
// petición y no se puede obtener con get(). Ejecuta el spec, lee el error
// y arregla servicioDe(). No cambies las pruebas.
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
