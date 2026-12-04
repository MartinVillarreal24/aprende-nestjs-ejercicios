import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cerrarSiInactivo } from './inactividad.js';

describe('cerrar-por-inactividad', () => {
  let cierres: number;
  let servidor: EventEmitter;

  const app = {
    async close() {
      cierres++;
    },
  };

  beforeEach(() => {
    vi.useFakeTimers();
    cierres = 0;
    servidor = new EventEmitter();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('cierra tras ms sin ninguna petición', () => {
    cerrarSiInactivo(app, servidor, 1000);

    vi.advanceTimersByTime(999);
    expect(cierres, 'Antes de que pasen 1000 ms no debe cerrarse.').toBe(0);

    vi.advanceTimersByTime(1);
    expect(
      cierres,
      'Pasados 1000 ms sin peticiones debe llamarse a app.close() una vez. Empieza a contar al llamar a la función.',
    ).toBe(1);
  });

  it('cada petición reinicia la cuenta', () => {
    cerrarSiInactivo(app, servidor, 1000);
    vi.advanceTimersByTime(800);

    const respuesta = new EventEmitter();
    servidor.emit('request', {}, respuesta);
    respuesta.emit('close');
    vi.advanceTimersByTime(800);

    expect(
      cierres,
      'La petición reinició la cuenta: 800 ms después de terminar todavía no debe haberse cerrado.',
    ).toBe(0);

    vi.advanceTimersByTime(200);
    expect(
      cierres,
      'A los 1000 ms de terminar la última respuesta debe cerrarse.',
    ).toBe(1);
  });

  it('no cierra mientras una petición siga abierta', () => {
    cerrarSiInactivo(app, servidor, 1000);
    const respuesta = new EventEmitter();
    servidor.emit('request', {}, respuesta);

    vi.advanceTimersByTime(5000);
    expect(
      cierres,
      'Una petición sigue sin responder: no puedes cerrar la aplicación aunque hayan pasado más de 1000 ms.',
    ).toBe(0);

    respuesta.emit('close');
    vi.advanceTimersByTime(1000);
    expect(
      cierres,
      'Al terminar la última respuesta empieza de nuevo la cuenta y, pasados 1000 ms, se cierra.',
    ).toBe(1);
  });

  it('cierra una sola vez', () => {
    cerrarSiInactivo(app, servidor, 1000);

    vi.advanceTimersByTime(10_000);

    expect(cierres, 'app.close() debe llamarse una única vez.').toBe(1);
  });
});
