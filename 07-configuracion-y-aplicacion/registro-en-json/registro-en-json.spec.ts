import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearLogger } from './logger-config.js';

describe('registro-en-json', () => {
  let salida: string[];

  beforeEach(() => {
    salida = [];
    const guardar = (texto: string | Uint8Array) => {
      salida.push(String(texto));
      return true;
    };
    vi.spyOn(process.stdout, 'write').mockImplementation(guardar);
    vi.spyOn(process.stderr, 'write').mockImplementation(guardar);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const lineas = () =>
    salida.map((linea) => {
      try {
        return JSON.parse(linea);
      } catch {
        return expect.fail(`Cada línea del registro debería ser JSON válido, pero salió: ${linea.trim()}`);
      }
    });

  it('escribe cada registro como un objeto JSON', () => {
    const logger = crearLogger();

    logger.log('Pedido creado', { pedido: 7 });

    const [linea] = lineas();
    expect(linea.level, 'El campo "level" debería ser "log".').toBe('log');
    expect(linea.message, 'El campo "message" debería ser el mensaje.').toBe('Pedido creado');
    expect(linea.params, 'Los datos extra deberían ir en "params".').toEqual({ pedido: 7 });
  });

  it('no escribe los niveles debug ni verbose', () => {
    const logger = crearLogger();

    logger.debug('detalle');
    logger.verbose('más detalle');
    logger.warn('aviso');

    expect(salida.length, 'Solo debería salir 1 línea (la de warn): debug y verbose están desactivados.').toBe(1);
    expect(lineas()[0].level, 'La única línea debería ser de nivel "warn".').toBe('warn');
  });

  it('enmascara las propiedades llamadas password', () => {
    const logger = crearLogger();

    logger.log('Inicio de sesión', { usuario: 'ana', password: 'secreta123' });

    const [linea] = lineas();
    expect(linea.params.usuario, 'Las demás propiedades se muestran tal cual.').toBe('ana');
    expect(linea.params.password, 'password debería salir como "[REDACTED]". Usa la opción redact.').toBe('[REDACTED]');
  });
});
