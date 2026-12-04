import { defaultTraceIdGenerator, openTelemetryTraceIdGenerator } from '@nestjs/observe';
import { describe, expect, it } from 'vitest';
import { idDeTraza } from './traza.js';

const TRACEPARENT = '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const SIN_MUESTREAR = '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-00';

// Cases with a single answer: we compare it against the real generator from @nestjs/observe.
const conOpenTelemetry: Record<string, Record<string, string>> = {
  'solo x-request-id': { 'x-request-id': 'pedido-42' },
  'solo traceparent': { traceparent: TRACEPARENT },
  'los dos, distintos': { traceparent: TRACEPARENT, 'x-request-id': 'pedido-42' },
  'traceparent con la traza sin muestrear': { traceparent: SIN_MUESTREAR },
};
const sinOpenTelemetry: Record<string, Record<string, string>> = {
  'solo x-request-id': { 'x-request-id': 'pedido-42' },
  'los dos, distintos': { traceparent: TRACEPARENT, 'x-request-id': 'pedido-42' },
};

// Cases where there is no usable identifier: a new one comes out.
const aleatorios: Record<string, Record<string, string>> = {
  'sin cabeceras': {},
  'x-request-id con espacios': { 'x-request-id': 'hola mundo' },
  'x-request-id demasiado largo': { 'x-request-id': 'a'.repeat(129) },
  'traceparent en mayúsculas': { traceparent: TRACEPARENT.toUpperCase() },
  'traceparent con la traza a cero': {
    traceparent: '00-00000000000000000000000000000000-00f067aa0ba902b7-01',
  },
};

describe('traza-desde-cabeceras', () => {
  for (const [nombre, cabeceras] of Object.entries(sinOpenTelemetry)) {
    it(`sin OpenTelemetry coincide con el SDK: ${nombre}`, () => {
      expect(
        idDeTraza(cabeceras, false),
        'Con `openTelemetry` apagado, traceparent se ignora y solo cuenta x-request-id.',
      ).toBe(defaultTraceIdGenerator({ headers: cabeceras }));
    });
  }

  it('sin OpenTelemetry un traceparent no sirve de nada', () => {
    const resultado = idDeTraza({ traceparent: TRACEPARENT }, false);

    expect(resultado, 'Sin `openTelemetry`, traceparent se ignora: debería salir un UUID nuevo.').toMatch(UUID);
    expect(resultado, 'No debería adoptar la traza de traceparent.').not.toBe('4bf92f35-77b3-4da6-a3ce-929d0e0e4736');
  });

  for (const [nombre, cabeceras] of Object.entries(conOpenTelemetry)) {
    it(`con OpenTelemetry coincide con el SDK: ${nombre}`, () => {
      expect(
        idDeTraza(cabeceras, true),
        'Con `openTelemetry` activo, un traceparent válido gana a x-request-id; el id se escribe como UUID.',
      ).toBe(openTelemetryTraceIdGenerator({ headers: cabeceras }));
    });
  }

  for (const [nombre, cabeceras] of Object.entries(aleatorios)) {
    it(`genera un identificador nuevo: ${nombre}`, () => {
      const primero = idDeTraza(cabeceras, true);
      const segundo = idDeTraza(cabeceras, true);

      expect(primero, 'Sin una cabecera aprovechable debería generarse un UUID.').toMatch(UUID);
      expect(primero, 'Cada petición debería recibir un identificador distinto.').not.toBe(segundo);
    });
  }
});
