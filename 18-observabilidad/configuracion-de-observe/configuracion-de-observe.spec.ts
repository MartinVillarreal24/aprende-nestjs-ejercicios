import { describe, expect, it } from 'vitest';
import { opcionesDeObserve } from './opciones.js';

describe('configuracion-de-observe', () => {
  it('en desarrollo Observe queda apagado y no necesita claves', () => {
    const opciones = opcionesDeObserve({ NODE_ENV: 'development' });

    expect(opciones.enabled, 'Fuera de producción `enabled` debería ser false.').toBe(false);
    expect(opciones.serviceId, 'El serviceId debería ser "tienda-api".').toBe('tienda-api');
    expect(opciones.appKey, 'Sin OBSERVE_APP_KEY, appKey debería ser una cadena vacía.').toBe('');
    expect(opciones.appSecret, 'Sin OBSERVE_APP_SECRET, appSecret debería ser una cadena vacía.').toBe('');
  });

  it('en producción se enciende y lee claves y versión del entorno', () => {
    const opciones = opcionesDeObserve({
      NODE_ENV: 'production',
      OBSERVE_APP_KEY: 'clave',
      OBSERVE_APP_SECRET: 'secreto',
      GIT_SHA: 'a1b2c3d',
    });

    expect(opciones.enabled, 'Con NODE_ENV=production, `enabled` debería ser true.').toBe(true);
    expect(opciones.appKey, 'appKey debería salir de OBSERVE_APP_KEY.').toBe('clave');
    expect(opciones.appSecret, 'appSecret debería salir de OBSERVE_APP_SECRET.').toBe('secreto');
    expect(opciones.serviceVersion, 'serviceVersion debería ser el valor de GIT_SHA.').toBe('a1b2c3d');
  });

  it('la tasa de muestreo es un número entre 0 y 1', () => {
    expect(opcionesDeObserve({}).tracesSampleRate, 'Sin OBSERVE_SAMPLE_RATE se guarda todo (1).').toBe(1);
    expect(
      opcionesDeObserve({ OBSERVE_SAMPLE_RATE: '0.25' }).tracesSampleRate,
      'OBSERVE_SAMPLE_RATE llega como texto: conviértelo a número.',
    ).toBe(0.25);
    expect(opcionesDeObserve({ OBSERVE_SAMPLE_RATE: '7' }).tracesSampleRate, 'Una tasa mayor que 1 se recorta a 1.').toBe(1);
    expect(opcionesDeObserve({ OBSERVE_SAMPLE_RATE: '-3' }).tracesSampleRate, 'Una tasa negativa se recorta a 0.').toBe(0);
  });

  it('enmascara los datos sensibles de la tienda y no inventa una versión', () => {
    const opciones = opcionesDeObserve({});

    expect(opciones.redaction?.keys, 'redaction.keys debería listar cardNumber y nationalId.').toEqual([
      'cardNumber',
      'nationalId',
    ]);
    expect(opciones.serviceVersion, 'Sin GIT_SHA no hay versión: debería quedar sin definir.').toBeUndefined();
  });
});
