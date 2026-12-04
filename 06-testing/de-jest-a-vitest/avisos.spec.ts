import { afterEach, describe, expect, it } from 'vitest';
import { AvisosService } from './avisos.service.js';

// In a Jest project, `jest` is a global; here it is only declared so the file compiles.
declare const jest: any;

// Exercise: this spec is written for Jest. Convert it to Vitest: the API is
// almost identical, only the utilities object changes. Do not change what is
// checked; in Vitest that object has to be imported from 'vitest'.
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
