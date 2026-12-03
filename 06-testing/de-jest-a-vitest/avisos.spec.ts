import { afterEach, describe, expect, it } from 'vitest';
import { AvisosService } from './avisos.service.js';

// En un proyecto Jest, `jest` es un global; aquí solo se declara para que el archivo compile.
declare const jest: any;

// Este spec está escrito para Jest. Conviértelo a Vitest: la API es casi
// idéntica, solo cambia el objeto de utilidades. No cambies lo que se
// comprueba; en Vitest ese objeto hay que importarlo de 'vitest'.
describe('AvisosService', () => {
  const servicio = new AvisosService();

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('llama al aviso justo a los 5 segundos', () => {
    jest.useFakeTimers();
    const aviso = jest.fn();

    servicio.programar(aviso, 5000);
    jest.advanceTimersByTime(4999);
    expect(aviso).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it('anuncia el texto con el prefijo [aviso]', () => {
    const espia = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    servicio.anunciar('hola');

    expect(espia).toHaveBeenCalledWith('[aviso] hola');
  });
});
