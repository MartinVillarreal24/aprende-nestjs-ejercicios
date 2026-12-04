import { Logger } from '@nestjs/common';
import { context, trace } from '@opentelemetry/api';
import { logs, SeverityNumber } from '@opentelemetry/api-logs';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { InMemoryLogRecordExporter, LoggerProvider, SimpleLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { RegistroOtel } from './registro.js';

const exportadorDeRegistros = new InMemoryLogRecordExporter();
const proveedorDeRegistros = new LoggerProvider({
  processors: [new SimpleLogRecordProcessor({ exporter: exportadorDeRegistros })],
});
const proveedorDeTramos = new TracerProvider({
  spanProcessors: [new SimpleSpanProcessor({ exporter: new InMemorySpanExporter() })],
});

describe('registro-con-traza', () => {
  beforeAll(() => {
    context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
    trace.setGlobalTracerProvider(proveedorDeTramos);
    logs.setGlobalLoggerProvider(proveedorDeRegistros);
  });

  afterAll(async () => {
    logs.disable();
    trace.disable();
    context.disable();
    await proveedorDeRegistros.shutdown();
    await proveedorDeTramos.shutdown();
  });

  beforeEach(() => exportadorDeRegistros.reset());

  it('cada nivel de Nest se convierte en su severidad de OpenTelemetry', () => {
    const registro = new RegistroOtel();
    registro.log('uno', 'Pedidos');
    registro.warn('dos', 'Pedidos');
    registro.error('tres', 'Pedidos');

    const emitidos = exportadorDeRegistros.getFinishedLogRecords();
    expect(
      emitidos.map((r) => [r.body, r.severityNumber, r.severityText]),
      'log → INFO, warn → WARN, error → ERROR, con el mensaje como cuerpo (body).',
    ).toEqual([
      ['uno', SeverityNumber.INFO, 'INFO'],
      ['dos', SeverityNumber.WARN, 'WARN'],
      ['tres', SeverityNumber.ERROR, 'ERROR'],
    ]);
    expect(emitidos[0]?.attributes, 'El contexto de Nest debería viajar como atributo "nest.contexto".').toEqual({
      'nest.contexto': 'Pedidos',
    });
  });

  it('un registro escrito dentro de un tramo queda enlazado a su traza', () => {
    const logger = new Logger('Pedidos');
    Logger.overrideLogger(new RegistroOtel());
    const tracer = trace.getTracer('tienda');

    let esperado: { traceId: string; spanId: string } | undefined;
    tracer.startActiveSpan('pedidos.cobrar', (tramo) => {
      esperado = { traceId: tramo.spanContext().traceId, spanId: tramo.spanContext().spanId };
      logger.log('cobrando');
      tramo.end();
    });

    const [registro] = exportadorDeRegistros.getFinishedLogRecords();
    expect(registro?.body, 'Logger.log() de Nest debería llegar como registro de OpenTelemetry.').toBe('cobrando');
    expect(
      registro?.spanContext,
      'El registro debería llevar el traceId y el spanId del tramo activo: se enlaza solo, sin tocar nada más.',
    ).toMatchObject(esperado!);
    Logger.overrideLogger(['error']);
  });
});
