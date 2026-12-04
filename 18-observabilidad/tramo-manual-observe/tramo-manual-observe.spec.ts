import { Test } from '@nestjs/testing';
import { TracerService } from '@nestjs/observe';
import { beforeEach, describe, expect, it } from 'vitest';
import { RecalculoService } from './recalculo.js';

// A fake TracerService that records what it is asked. This way we test our
// calls without an account, without a network and without the real SDK.
function crearFalso() {
  const tramos: { nombre: string; etiquetas: Record<string, unknown> }[] = [];
  const contadores: Record<string, number> = {};
  const falso = {
    async createSpan(nombre: string, callback: (span: { addTags(e: Record<string, unknown>): void }) => unknown) {
      const tramo = { nombre, etiquetas: {} as Record<string, unknown> };
      tramos.push(tramo);
      return callback({ addTags: (etiquetas) => Object.assign(tramo.etiquetas, etiquetas) });
    },
    counter(nombre: string) {
      return {
        increment() {
          contadores[nombre] = (contadores[nombre] ?? 0) + 1;
        },
      };
    },
  };
  return { falso, tramos, contadores };
}

describe('tramo-manual-observe', () => {
  let servicio: RecalculoService;
  let tramos: ReturnType<typeof crearFalso>['tramos'];
  let contadores: ReturnType<typeof crearFalso>['contadores'];

  beforeEach(async () => {
    const { falso, tramos: t, contadores: c } = crearFalso();
    tramos = t;
    contadores = c;
    const moduleRef = await Test.createTestingModule({
      providers: [RecalculoService, { provide: TracerService, useValue: falso }],
    }).compile();
    servicio = moduleRef.get(RecalculoService);
  });

  it('devuelve la suma de los precios', async () => {
    const total = await servicio.recalcular('p-1', [10, 5, 2.5]);

    expect(total, 'recalcular() debería devolver la suma de los precios.').toBe(17.5);
  });

  it('el cálculo ocurre en un tramo con el id del pedido como etiqueta', async () => {
    await servicio.recalcular('p-1', [10, 5]);

    expect(tramos, 'Debería haberse creado un único tramo, "pedidos.recalcular", con createSpan.').toHaveLength(1);
    expect(tramos[0]?.nombre).toBe('pedidos.recalcular');
    expect(tramos[0]?.etiquetas, 'El tramo debería llevar la etiqueta pedidoId (usa span.addTags).').toEqual({
      pedidoId: 'p-1',
    });
  });

  it('cada recálculo suma uno al contador', async () => {
    await servicio.recalcular('p-1', [1]);
    await servicio.recalcular('p-2', [2]);

    expect(
      contadores['pedidos.recalculados'],
      'El contador "pedidos.recalculados" debería valer 2 tras dos recálculos (this.tracer.counter(...).increment()).',
    ).toBe(2);
  });
});
