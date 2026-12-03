import { EventEmitterModule } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AlmacenOyente, PedidosService } from './pedidos.js';

describe('cancelar-esperando', () => {
  let pedidos: PedidosService;
  let almacen: AlmacenOyente;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      providers: [PedidosService, AlmacenOyente],
    }).compile();
    await moduleRef.init();
    pedidos = moduleRef.get(PedidosService);
    almacen = moduleRef.get(AlmacenOyente);
  });

  it('cancelar() espera a que el oyente libere el stock', async () => {
    const resultado = await pedidos.cancelar(7);

    expect(
      resultado,
      'cancelar(7) debería devolver stockLiberado: true. Con emit() no esperas al oyente asíncrono: usa emitAsync() y espera su resultado con await.',
    ).toEqual({ id: 7, stockLiberado: true });
  });

  it('el stock queda liberado en el almacén', async () => {
    await pedidos.cancelar(3);

    expect(almacen.liberados.has(3), 'El almacén debería tener liberado el pedido 3.').toBe(true);
  });

  it('cancelar pedidos distintos no mezcla resultados', async () => {
    const [a, b] = await Promise.all([pedidos.cancelar(1), pedidos.cancelar(2)]);

    expect([a.stockLiberado, b.stockLiberado], 'Cada cancelación debería esperar a su propio oyente.').toEqual([true, true]);
  });
});
