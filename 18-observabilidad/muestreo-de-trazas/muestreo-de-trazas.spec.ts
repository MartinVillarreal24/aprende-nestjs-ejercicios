import { ROOT_CONTEXT, TraceFlags, trace } from '@opentelemetry/api';
import { InMemorySpanExporter } from '@opentelemetry/sdk-trace';
import { describe, expect, it } from 'vitest';
import { crearProveedor } from './proveedor.js';

function contextoRemoto(muestreada: boolean) {
  return trace.setSpanContext(ROOT_CONTEXT, {
    traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
    spanId: '00f067aa0ba902b7',
    traceFlags: muestreada ? TraceFlags.SAMPLED : TraceFlags.NONE,
    isRemote: true,
  });
}

function crear(proporcion: number) {
  const exportador = new InMemorySpanExporter();
  const proveedor = crearProveedor(exportador, proporcion);
  return { exportador, tracer: proveedor.getTracer('prueba') };
}

describe('muestreo-de-trazas', () => {
  it('con proporción 1 se guarda cada traza', () => {
    const { exportador, tracer } = crear(1);
    for (let i = 0; i < 50; i++) tracer.startSpan('peticion').end();

    expect(exportador.getFinishedSpans(), 'Con proporción 1 deberían guardarse los 50 tramos.').toHaveLength(50);
  });

  it('con proporción 0 no se guarda ninguna traza nueva', () => {
    const { exportador, tracer } = crear(0);
    for (let i = 0; i < 50; i++) tracer.startSpan('peticion').end();

    expect(exportador.getFinishedSpans(), 'Con proporción 0 no debería guardarse ningún tramo.').toHaveLength(0);
  });

  it('con proporción 0.5 se guarda aproximadamente la mitad', () => {
    const { exportador, tracer } = crear(0.5);
    for (let i = 0; i < 1000; i++) tracer.startSpan('peticion').end();

    const guardados = exportador.getFinishedSpans().length;
    expect(guardados, `Se guardaron ${guardados} de 1000: con proporción 0.5 deberían ser unos 500.`).toBeGreaterThan(380);
    expect(guardados).toBeLessThan(620);
  });

  it('respeta la decisión de quien llamó: una traza ya muestreada se guarda aunque la proporción sea 0', () => {
    const { exportador, tracer } = crear(0);

    tracer.startSpan('servidor', {}, contextoRemoto(true)).end();

    expect(
      exportador.getFinishedSpans(),
      'Con un padre remoto muestreado (flags 01) el tramo debería guardarse: usa ParentBasedSampler.',
    ).toHaveLength(1);
  });

  it('respeta la decisión de quien llamó: una traza descartada se descarta aunque la proporción sea 1', () => {
    const { exportador, tracer } = crear(1);

    tracer.startSpan('servidor', {}, contextoRemoto(false)).end();

    expect(
      exportador.getFinishedSpans(),
      'Con un padre remoto no muestreado (flags 00) el tramo no debería guardarse.',
    ).toHaveLength(0);
  });
});
