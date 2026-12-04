import { describe, expect, it, vi } from 'vitest';
import { InformesProcessor } from './informes.processor.js';

// We test the processor without Redis or a queue: it is a class with a
// process(job) method, so we hand it a fake job with the bare minimum it uses.
function trabajoFalso(name: string, data: { titulo: string; paginas: number }) {
  return { name, data, id: '1', updateProgress: vi.fn(async (_porcentaje: number) => {}) };
}

describe('procesador-de-informes', () => {
  it('devuelve el nombre del archivo generado', async () => {
    const trabajo = trabajoFalso('generar', { titulo: 'ventas', paginas: 2 });

    const resultado = await new InformesProcessor().process(trabajo as never);

    expect(resultado, 'process() debería devolver "<titulo>.pdf", por ejemplo "ventas.pdf".').toBe('ventas.pdf');
  });

  it('informa del progreso tras cada página', async () => {
    const trabajo = trabajoFalso('generar', { titulo: 'ventas', paginas: 3 });

    await new InformesProcessor().process(trabajo as never);

    expect(
      trabajo.updateProgress.mock.calls.map(([porcentaje]) => porcentaje),
      'Con 3 páginas, updateProgress debería llamarse con 33, 67 y 100, en ese orden.',
    ).toEqual([33, 67, 100]);
  });

  it('rechaza los trabajos que no son "generar"', async () => {
    const trabajo = trabajoFalso('imprimir', { titulo: 'ventas', paginas: 1 });

    await expect(
      new InformesProcessor().process(trabajo as never),
      'Un trabajo con otro nombre debería fallar con "Tipo de trabajo desconocido: imprimir".',
    ).rejects.toThrow('Tipo de trabajo desconocido: imprimir');
    expect(trabajo.updateProgress, 'Un trabajo desconocido no debería informar de progreso.').not.toHaveBeenCalled();
  });
});
