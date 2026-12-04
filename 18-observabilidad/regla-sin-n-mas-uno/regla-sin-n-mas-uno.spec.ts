import { Test } from '@nestjs/testing';
import { context, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { InMemorySpanExporter, SimpleSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { CatalogoService, Repositorio } from './catalogo.js';

const exportador = new InMemorySpanExporter();
const proveedor = new TracerProvider({ spanProcessors: [new SimpleSpanProcessor({ exporter: exportador })] });

describe('regla-sin-n-mas-uno', () => {
  let catalogo: CatalogoService;

  beforeAll(() => {
    context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
    trace.setGlobalTracerProvider(proveedor);
  });

  afterAll(async () => {
    trace.disable();
    context.disable();
    await proveedor.shutdown();
  });

  beforeEach(async () => {
    exportador.reset();
    const moduleRef = await Test.createTestingModule({ providers: [CatalogoService, Repositorio] }).compile();
    catalogo = moduleRef.get(CatalogoService);
  });

  it('el listado sigue siendo el mismo: producto, nombre y categoría', async () => {
    const lista = await catalogo.listar();

    expect(lista, 'Deberían salir los 10 productos.').toHaveLength(10);
    expect(lista[0], 'Cada producto debería llevar id, nombre y el nombre de su categoría.').toEqual({
      id: 1,
      nombre: 'producto-1',
      categoria: 'cocina',
    });
    expect(lista[4]?.categoria, 'El producto 5 es de la categoría 2 ("jardín").').toBe('jardín');
  });

  it('cumple la regla: como máximo 2 consultas a la base de datos', async () => {
    await catalogo.listar();

    const consultas = exportador.getFinishedSpans().filter((tramo) => tramo.name === 'db.query');
    expect(
      consultas.length,
      `Hay ${consultas.length} consultas "db.query" y la regla permite 2 como máximo. Pide las categorías de una sola vez con repositorio.categorias().`,
    ).toBeLessThanOrEqual(2);
  });
});
