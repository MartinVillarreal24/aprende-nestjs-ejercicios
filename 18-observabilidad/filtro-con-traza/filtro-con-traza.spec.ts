import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { context, SpanStatusCode, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from './filtro.js';

const exportador = new InMemorySpanExporter();
const proveedor = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })] });

describe('filtro-con-traza', () => {
  let app: INestApplication;

  beforeAll(async () => {
    context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
    trace.setGlobalTracerProvider(proveedor);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    trace.disable();
    context.disable();
    await proveedor.shutdown();
  });

  beforeEach(() => exportador.reset());

  async function tramoDe(ruta: string) {
    const res = await request(app.getHttpServer()).get(ruta);
    await new Promise((resolver) => setTimeout(resolver, 10));
    return { res, tramo: exportador.getFinishedSpans().find((t) => t.name === 'peticion') };
  }

  it('el cliente sigue recibiendo el estado correcto', async () => {
    expect((await tramoDe('/falla')).res.status, 'Un error inesperado sigue siendo un 500.').toBe(500);
    expect((await tramoDe('/no-hay')).res.status, 'Una NotFoundException sigue siendo un 404.').toBe(404);
  });

  it('un error inesperado queda en el tramo: excepción y estado ERROR', async () => {
    const { tramo } = await tramoDe('/falla');

    expect(tramo?.status.code, 'Un 500 debería marcar el tramo activo con estado ERROR.').toBe(SpanStatusCode.ERROR);
    const evento = tramo?.events.find((e) => e.name === 'exception');
    expect(evento?.attributes?.['exception.message'], 'El tramo debería guardar la excepción con recordException().').toBe(
      'la base de datos no responde',
    );
    expect(tramo?.attributes['http.response.status_code'], 'El tramo debería guardar el código de estado.').toBe(500);
  });

  it('un 404 se anota, pero no cuenta como fallo', async () => {
    const { tramo } = await tramoDe('/no-hay');

    expect(tramo?.attributes['http.response.status_code'], 'El tramo debería guardar el código 404.').toBe(404);
    expect(tramo?.status.code, 'Un 404 es una respuesta esperada: el estado del tramo no debería ser ERROR.').toBe(
      SpanStatusCode.UNSET,
    );
    expect(tramo?.events, 'Un 404 no debería guardar ninguna excepción en el tramo.').toHaveLength(0);
  });
});
