import { context, SpanStatusCode, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PreciosService } from './precios.js';

// Un SDK de OpenTelemetry mínimo que guarda los tramos en memoria: sin red ni colector.
const exportador = new InMemorySpanExporter();
const proveedor = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })] });

describe('tramo-de-precios', () => {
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

  it('cotizar() sigue devolviendo el total', async () => {
    const total = await new PreciosService().cotizar({
      articulos: [{ nombre: 'taza', precio: 8 }, { nombre: 'plato', precio: 12 }],
    });

    expect(total, 'cotizar() debería devolver la suma de los precios.').toBe(20);
  });

  it('registra un tramo con el número de artículos', async () => {
    await new PreciosService().cotizar({ articulos: [{ nombre: 'taza', precio: 8 }] });

    const tramos = exportador.getFinishedSpans();
    expect(tramos, 'Debería haberse terminado exactamente un tramo (¿llamas a span.end()?).').toHaveLength(1);
    expect(tramos[0]?.name, 'El tramo debería llamarse "PreciosService.cotizar".').toBe('PreciosService.cotizar');
    expect(tramos[0]?.attributes, 'El tramo debería llevar el atributo carrito.articulos = 1.').toEqual({
      'carrito.articulos': 1,
    });
    expect(tramos[0]?.status.code, 'Si todo va bien, el estado no se toca (UNSET).').toBe(SpanStatusCode.UNSET);
  });

  it('si el cálculo falla, el tramo guarda la excepción, queda en ERROR y el error sigue subiendo', async () => {
    await expect(
      new PreciosService().cotizar({ articulos: [{ nombre: 'taza', precio: -1 }] }),
      'El error original debería seguir lanzándose.',
    ).rejects.toThrow('Precio negativo');

    const tramos = exportador.getFinishedSpans();
    expect(tramos, 'Aunque falle, el tramo debe terminar (end() en finally).').toHaveLength(1);
    expect(tramos[0]?.status.code, 'El tramo debería quedar con estado ERROR.').toBe(SpanStatusCode.ERROR);
    expect(
      tramos[0]?.events.map((evento) => evento.name),
      'recordException() debería haber añadido un evento "exception".',
    ).toEqual(['exception']);
  });
});
