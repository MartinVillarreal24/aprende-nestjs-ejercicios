import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { context, propagation, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule, inyectarContexto } from './propagacion.js';

const exportador = new InMemorySpanExporter();
const proveedor = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })] });

describe('propagar-traceparent', () => {
  let app: INestApplication;

  beforeAll(async () => {
    context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
    propagation.setGlobalPropagator(new W3CTraceContextPropagator());
    trace.setGlobalTracerProvider(proveedor);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    propagation.disable();
    trace.disable();
    context.disable();
    await proveedor.shutdown();
  });

  beforeEach(() => exportador.reset());

  it('inyectarContexto() escribe la cabecera traceparent del tramo activo', () => {
    const tracer = trace.getTracer('prueba');
    const cabeceras = tracer.startActiveSpan('cliente.llamar', (tramo) => {
      const resultado = inyectarContexto({});
      tramo.end();
      return { resultado, ids: tramo.spanContext() };
    });

    expect(
      cabeceras.resultado.traceparent,
      'Debería existir la cabecera "traceparent" con el formato 00-<traza>-<tramo>-01 (propagation.inject).',
    ).toBe(`00-${cabeceras.ids.traceId}-${cabeceras.ids.spanId}-01`);
  });

  it('el tramo del servidor cuelga del tramo del cliente que lo llamó', async () => {
    const tracer = trace.getTracer('prueba');
    let cliente: { traceId: string; spanId: string } | undefined;
    const cabeceras = tracer.startActiveSpan('cliente.llamar', (tramo) => {
      cliente = { traceId: tramo.spanContext().traceId, spanId: tramo.spanContext().spanId };
      const salida = inyectarContexto({});
      tramo.end();
      return salida;
    });

    await request(app.getHttpServer()).get('/pedidos').set(cabeceras).expect(200);

    const servidor = exportador.getFinishedSpans().find((tramo) => tramo.name === 'servidor.pedidos');
    expect(servidor, 'El controlador debería haber creado el tramo "servidor.pedidos".').toBeDefined();
    expect(
      servidor?.spanContext().traceId,
      'El tramo del servidor debería seguir la traza del cliente (extrae el contexto en el middleware).',
    ).toBe(cliente?.traceId);
    expect(
      servidor?.parentSpanContext?.spanId,
      'El padre del tramo del servidor debería ser el tramo del cliente.',
    ).toBe(cliente?.spanId);
  });

  it('sin cabecera traceparent el servidor empieza una traza nueva', async () => {
    await request(app.getHttpServer()).get('/pedidos').expect(200);

    const servidor = exportador.getFinishedSpans().find((tramo) => tramo.name === 'servidor.pedidos');
    expect(servidor?.parentSpanContext, 'Sin contexto entrante, el tramo debería ser una raíz.').toBeUndefined();
  });
});
