import { metrics } from '@opentelemetry/api';
import {
  AggregationTemporality,
  InMemoryMetricExporter,
  MeterProvider,
  PeriodicExportingMetricReader,
} from '@opentelemetry/sdk-metrics';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PedidosMetricas } from './metricas.js';

// Las métricas se agregan en memoria y se leen con un exportador en memoria.
// DELTA: cada lectura trae solo lo ocurrido desde la anterior, así las pruebas no se pisan.
const exportador = new InMemoryMetricExporter(AggregationTemporality.DELTA);
const lector = new PeriodicExportingMetricReader({ exporter: exportador, exportIntervalMillis: 3_600_000 });
const proveedor = new MeterProvider({ readers: [lector] });

async function leer(nombre: string) {
  exportador.reset();
  await proveedor.forceFlush();
  const todas = exportador
    .getMetrics()
    .flatMap((recurso) => recurso.scopeMetrics)
    .flatMap((ambito) => ambito.metrics);
  return todas.find((metrica) => metrica.descriptor.name === nombre);
}

describe('contador-de-pedidos', () => {
  beforeAll(() => {
    metrics.setGlobalMeterProvider(proveedor);
  });

  afterAll(async () => {
    metrics.disable();
    await proveedor.shutdown();
  });

  beforeEach(async () => {
    await proveedor.forceFlush();
  });

  it('el contador suma un pedido por canal', async () => {
    const pedidos = new PedidosMetricas();
    pedidos.registrar('p-1', 'web', 120);
    pedidos.registrar('p-2', 'web', 80);
    pedidos.registrar('p-3', 'app', 200);

    const contador = await leer('pedidos.creados');

    expect(contador, 'Debería existir un contador llamado "pedidos.creados".').toBeDefined();
    expect(contador?.descriptor.unit, 'La unidad del contador debería ser "{pedido}".').toBe('{pedido}');
    const porCanal = Object.fromEntries(
      (contador?.dataPoints ?? []).map((punto) => [JSON.stringify(punto.attributes), punto.value]),
    );
    expect(
      porCanal,
      'Debería haber una serie por canal, y solo con el atributo "canal" (nada de ids de pedido): web = 2, app = 1.',
    ).toEqual({ '{"canal":"web"}': 2, '{"canal":"app"}': 1 });
  });

  it('el histograma guarda cuántos pedidos y cuánto tiempo, por canal', async () => {
    const pedidos = new PedidosMetricas();
    pedidos.registrar('p-1', 'web', 120);
    pedidos.registrar('p-2', 'web', 80);

    const histograma = await leer('pedidos.duracion');

    expect(histograma, 'Debería existir un histograma llamado "pedidos.duracion".').toBeDefined();
    expect(histograma?.descriptor.unit, 'La unidad del histograma debería ser "ms".').toBe('ms');
    const punto = histograma?.dataPoints[0];
    expect(punto?.attributes, 'El histograma también va por canal.').toEqual({ canal: 'web' });
    expect(punto?.value, 'El histograma debería haber visto dos mediciones que suman 200 ms.').toMatchObject({
      count: 2,
      sum: 200,
    });
  });
});
