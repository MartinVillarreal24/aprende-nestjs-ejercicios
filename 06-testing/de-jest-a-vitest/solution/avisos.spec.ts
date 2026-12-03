import { afterEach, describe, expect, it, vi } from 'vitest';
import { AvisosService } from './avisos.service.js';

describe('AvisosService', () => {
  const servicio = new AvisosService();

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('llama al aviso justo a los 5 segundos', () => {
    vi.useFakeTimers();
    const aviso = vi.fn();

    servicio.programar(aviso, 5000);
    vi.advanceTimersByTime(4999);
    expect(aviso).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it('anuncia el texto con el prefijo [aviso]', () => {
    const espia = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    servicio.anunciar('hola');

    expect(espia).toHaveBeenCalledWith('[aviso] hola');
  });
});
