import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { InventarioService, PedidosController, PedidosService } from './pedidos.js';

// Exercise: run this spec and read Nest's error: the test module setup is
// incomplete. Fix it without touching the tests.
describe('PedidosController', () => {
  let controlador: PedidosController;
  let inventario: InventarioService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PedidosController],
    }).compile();

    controlador = moduleRef.get(PedidosController);
    inventario = moduleRef.get(InventarioService);
  });

  it('confirma un pedido con stock disponible', () => {
    const pedido = controlador.crear({ sku: 'cafe', cantidad: 2 });

    expect(pedido).toEqual({ sku: 'cafe', cantidad: 2, estado: 'confirmado' });
  });

  it('descuenta del inventario lo que se pide', () => {
    controlador.crear({ sku: 'cafe', cantidad: 2 });

    expect(inventario.disponible('cafe')).toBe(3);
  });

  it('rechaza un pedido sin stock suficiente', () => {
    expect(() => controlador.crear({ sku: 'te', cantidad: 1 })).toThrow(ConflictException);
  });
});
