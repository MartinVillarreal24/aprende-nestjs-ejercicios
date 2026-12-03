import { describe, expect, it } from 'vitest';
import { InformesVigilante } from './vigilante.js';

// Los decoradores de @nestjs/bullmq guardan el nombre del evento como metadato
// en el método. Aquí lo leemos directamente, sin necesidad de Redis.
const CLAVE_EVENTO = 'bullmq:worker_events_metadata';

function eventoDe(metodo: unknown): string | undefined {
  return Reflect.getMetadata(CLAVE_EVENTO, metodo as object)?.eventName;
}

describe('vigilante-de-informes', () => {
  it('alCompletar escucha el evento "completed"', () => {
    expect(
      eventoDe(InformesVigilante.prototype.alCompletar),
      'alCompletar debería llevar el decorador @OnWorkerEvent("completed").',
    ).toBe('completed');
  });

  it('alFallar escucha el evento "failed"', () => {
    expect(
      eventoDe(InformesVigilante.prototype.alFallar),
      'alFallar debería llevar el decorador @OnWorkerEvent("failed").',
    ).toBe('failed');
  });

  it('alCompletar anota el id y el resultado', () => {
    const vigilante = new InformesVigilante();

    vigilante.alCompletar({ id: '7' } as never, 'ventas.pdf');

    expect(vigilante.terminados, 'Debería anotarse "7: ventas.pdf" en terminados.').toEqual(['7: ventas.pdf']);
  });

  it('alFallar anota el id y el mensaje del error', () => {
    const vigilante = new InformesVigilante();

    vigilante.alFallar({ id: '9' } as never, new Error('el servicio de PDF no responde'));

    expect(vigilante.fallos, 'Debería anotarse "9: el servicio de PDF no responde" en fallos.').toEqual([
      '9: el servicio de PDF no responde',
    ]);
  });

  it('alFallar tolera un fallo sin trabajo', () => {
    const vigilante = new InformesVigilante();

    vigilante.alFallar(undefined, new Error('conexión perdida'));

    expect(vigilante.fallos, 'Sin trabajo, el id debería ser "desconocido": "desconocido: conexión perdida".').toEqual([
      'desconocido: conexión perdida',
    ]);
  });
});
