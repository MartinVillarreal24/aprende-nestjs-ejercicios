import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LimitadorService } from './limitador.service.js';

describe('LimitadorService', () => {
  let limitador: LimitadorService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
    limitador = new LimitadorService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('permite los tres primeros usos y bloquea el cuarto', () => {
    expect(limitador.permitir('ana')).toBe(true);
    expect(limitador.permitir('ana')).toBe(true);
    expect(limitador.permitir('ana')).toBe(true);
    expect(limitador.permitir('ana')).toBe(false);
  });

  it('sigue bloqueando un poco antes de que acabe la ventana', () => {
    for (let i = 0; i < 3; i++) limitador.permitir('ana');

    vi.advanceTimersByTime(59_999);

    expect(limitador.permitir('ana')).toBe(false);
  });

  it('libera la clave justo cuando acaba la ventana', () => {
    for (let i = 0; i < 3; i++) limitador.permitir('ana');

    vi.advanceTimersByTime(60_000);

    expect(limitador.permitir('ana')).toBe(true);
  });

  it('empieza a contar de nuevo tras liberarse', () => {
    for (let i = 0; i < 3; i++) limitador.permitir('ana');
    vi.advanceTimersByTime(60_000);

    expect(limitador.permitir('ana')).toBe(true);
    expect(limitador.permitir('ana')).toBe(true);
    expect(limitador.permitir('ana')).toBe(true);
    expect(limitador.permitir('ana')).toBe(false);
  });

  it('cada clave cuenta por separado', () => {
    for (let i = 0; i < 3; i++) limitador.permitir('ana');

    expect(limitador.permitir('ana')).toBe(false);
    expect(limitador.permitir('luis')).toBe(true);
  });
});
