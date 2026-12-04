import { context, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PedidosService } from './pedidos.js';

const exportador = new InMemorySpanExporter();
const proveedor = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })] });

describe('tramos-anidados', () => {
  beforeAll(() => {
    context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
    trace.setGlobalTracerProvider(proveedor);
  });

  afterAll(async () => {
    trace.disable();
    context.disable();
    await proveedor.shutdown();
  });

  beforeEach(() => exportador.reset());

  it('procesar() sigue devolviendo "ok" y deja tres tramos', async () => {
    const resultado = await new PedidosService().procesar('p-1');

    expect(resultado).toBe('ok');
    expect(
      exportador.getFinishedSpans().map((tramo) => tramo.name).sort(),
      'Deberían existir los tres tramos: inventario.reservar, pagos.cobrar y pedidos.procesar.',
    ).toEqual(['inventario.reservar', 'pagos.cobrar', 'pedidos.procesar']);
  });

  it('inventario y pagos cuelgan de pedidos.procesar y los tres comparten traza', async () => {
    await new PedidosService().procesar('p-1');

    const tramos = Object.fromEntries(exportador.getFinishedSpans().map((tramo) => [tramo.name, tramo]));
    const raiz = tramos['pedidos.procesar']!;
    expect(raiz.parentSpanContext, 'pedidos.procesar es la raíz: no debería tener padre.').toBeUndefined();
    for (const nombre of ['inventario.reservar', 'pagos.cobrar']) {
      expect(
        tramos[nombre]?.parentSpanContext?.spanId,
        `"${nombre}" debería colgar de pedidos.procesar: usa startActiveSpan para que sea el tramo activo.`,
      ).toBe(raiz.spanContext().spanId);
      expect(tramos[nombre]?.spanContext().traceId, `"${nombre}" debería estar en la misma traza que la raíz.`).toBe(
        raiz.spanContext().traceId,
      );
    }
  });

  it('la raíz conserva su atributo pedido.id', async () => {
    await new PedidosService().procesar('p-77');

    const raiz = exportador.getFinishedSpans().find((tramo) => tramo.name === 'pedidos.procesar');
    expect(raiz?.attributes, 'La raíz debería conservar el atributo "pedido.id".').toEqual({ 'pedido.id': 'p-77' });
  });
});
