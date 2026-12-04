import { Logger, type INestApplication, type LoggerService } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearApp } from './observe.js';

describe('observe-sin-cuenta', () => {
  let app: INestApplication | undefined;
  let mensajes: string[];
  let fetchEspia: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    mensajes = [];
    const registro: LoggerService = {
      log: (mensaje: unknown) => mensajes.push(String(mensaje)),
      warn: (mensaje: unknown) => mensajes.push(String(mensaje)),
      error: (mensaje: unknown) => mensajes.push(String(mensaje)),
    };
    Logger.overrideLogger(registro);
    fetchEspia = vi.spyOn(globalThis, 'fetch');
  });

  afterEach(async () => {
    await app?.close();
    app = undefined;
    Logger.overrideLogger(['error']);
    vi.restoreAllMocks();
  });

  async function arrancar() {
    try {
      app = await crearApp();
    } catch (error) {
      const primera = String((error as Error).message).split('\n')[0];
      expect.fail(
        `La aplicación no arrancó. ¿Importas ObserveModule.forRoot(...) en AppModule? Nest dice: ${primera}`,
      );
    }
    return app!;
  }

  it('Observe arranca apagado y no necesita claves', async () => {
    await arrancar();

    expect(
      mensajes.some((mensaje) => mensaje.includes('Observe is disabled')),
      'Observe debería arrancar con `enabled: false`: el SDK lo dice en el log ("Observe is disabled").',
    ).toBe(true);
    expect(fetchEspia, 'Con Observe apagado no debería salir ninguna petición de red.').not.toHaveBeenCalled();
  });

  it('adopta el x-request-id de la petición como identificador de traza', async () => {
    const aplicacion = await arrancar();

    const res = await request(aplicacion.getHttpServer()).get('/traza').set('x-request-id', 'pedido-42');

    expect(
      res.body,
      'currentTraceId() debería devolver el x-request-id entrante. ¿Pasas ObserveInstrument con la opción `instrument` de NestFactory.create?',
    ).toEqual({ traceId: 'pedido-42' });
  });

  it('genera un identificador cuando la petición no trae ninguno', async () => {
    const aplicacion = await arrancar();

    const res = await request(aplicacion.getHttpServer()).get('/traza');

    expect(
      res.body.traceId,
      'Sin x-request-id, el SDK debería generar un identificador (un UUID v7). ¿Pasas ObserveInstrument con la opción `instrument`?',
    ).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });
});
