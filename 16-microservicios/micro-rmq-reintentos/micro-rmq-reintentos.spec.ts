import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { RmqContext } from '@nestjs/microservices';
import { lastValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { COLA, MAX_INTENTOS, ReintentosInterceptor } from './reintentos.js';

function preparar(headers?: Record<string, unknown>) {
  const llamadas: string[] = [];
  const canal = {
    ack: vi.fn(() => llamadas.push('ack')),
    nack: vi.fn(() => llamadas.push('nack')),
    sendToQueue: vi.fn(() => llamadas.push('sendToQueue')),
    waitForConfirms: vi.fn(async () => {
      llamadas.push('waitForConfirms');
      return true;
    }),
  };
  const mensaje = { content: Buffer.from('{"id":1}'), fields: {}, properties: { headers, persistent: true } };
  const rmq = new RmqContext([mensaje, canal, 'tarea.hacer']);
  const contexto = { switchToRpc: () => ({ getContext: () => rmq }) } as unknown as ExecutionContext;
  const ejecutar = (resultado: 'bien' | 'mal') => {
    const next: CallHandler = { handle: () => (resultado === 'bien' ? of('hecho') : throwError(() => new Error('falló'))) };
    return lastValueFrom(new ReintentosInterceptor().intercept(contexto, next), { defaultValue: undefined });
  };
  return { canal, mensaje, ejecutar, llamadas };
}

describe('micro-rmq-reintentos', () => {
  it('confirma el mensaje cuando el manejador termina bien', async () => {
    const { canal, mensaje, ejecutar } = preparar();
    await ejecutar('bien');
    expect(canal.ack, 'Si el manejador tuvo éxito, el mensaje se confirma.').toHaveBeenCalledExactlyOnceWith(mensaje);
    expect(canal.sendToQueue).not.toHaveBeenCalled();
  });

  it('en el primer fallo publica una copia con x-intento = 2 y confirma el original después', async () => {
    const { canal, mensaje, ejecutar, llamadas } = preparar({ origen: 'web' });
    await expect(ejecutar('mal'), 'El interceptor no debe dejar pasar el error.').resolves.toBeUndefined();
    expect(canal.sendToQueue, 'Debes publicar una copia del mensaje en la cola.').toHaveBeenCalledTimes(1);
    const [cola, contenido, opciones] = canal.sendToQueue.mock.calls[0] as unknown as [string, Buffer, { headers: Record<string, unknown> }];
    expect(cola).toBe(COLA);
    expect(contenido, 'La copia lleva el mismo contenido.').toBe(mensaje.content);
    expect(opciones.headers, 'Conserva las cabeceras y suma el número de intento.').toEqual({ origen: 'web', 'x-intento': 2 });
    expect(llamadas, 'Primero publica y espera la confirmación del bróker; solo después confirma el original.').toEqual(['sendToQueue', 'waitForConfirms', 'ack']);
    expect(canal.nack).not.toHaveBeenCalled();
  });

  it('cuenta los intentos a partir de la cabecera del mensaje', async () => {
    const { canal, ejecutar } = preparar({ 'x-intento': 2 });
    await ejecutar('mal');
    const [, , opciones] = canal.sendToQueue.mock.calls[0] as unknown as [string, Buffer, { headers: Record<string, unknown> }];
    expect(opciones.headers['x-intento'], 'Un mensaje en su intento 2 se republica con x-intento = 3.').toBe(3);
  });

  it('en el último intento lo rechaza sin reencolar', async () => {
    const { canal, mensaje, ejecutar } = preparar({ 'x-intento': MAX_INTENTOS });
    await ejecutar('mal');
    expect(canal.nack, 'En el último intento: canal.nack(mensaje, false, false).').toHaveBeenCalledExactlyOnceWith(mensaje, false, false);
    expect(canal.sendToQueue, 'No hay más reintentos.').not.toHaveBeenCalled();
    expect(canal.ack, 'Un mensaje rechazado no se confirma.').not.toHaveBeenCalled();
  });
});
