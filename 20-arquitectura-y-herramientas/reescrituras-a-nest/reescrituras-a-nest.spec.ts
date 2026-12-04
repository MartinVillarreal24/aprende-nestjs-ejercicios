import { describe, expect, it } from 'vitest';
import { crearReescrituras } from './next-config.js';

describe('reescrituras-a-nest', () => {
  it('reenvía /api a Nest solo como último recurso (fallback)', () => {
    const reescrituras = crearReescrituras('http://localhost:3001');

    expect(
      reescrituras.fallback,
      'fallback debería tener una regla: { source: "/api/:path*", destination: "http://localhost:3001/api/:path*" }.',
    ).toEqual([
      {
        source: '/api/:path*',
        destination: 'http://localhost:3001/api/:path*',
      },
    ]);
  });

  it('deja vacías las otras dos listas', () => {
    const reescrituras = crearReescrituras('http://localhost:3001');

    expect(
      reescrituras.beforeFiles,
      'beforeFiles debe quedar vacía: se aplicaría antes que las páginas de Next.',
    ).toEqual([]);
    expect(
      reescrituras.afterFiles,
      'afterFiles debe quedar vacía: usa fallback.',
    ).toEqual([]);
  });

  it('usa la dirección que se le pasa', () => {
    const reescrituras = crearReescrituras('https://api.interna:8080');

    expect(
      reescrituras.fallback[0]?.destination,
      'El destino debería ser la dirección recibida más /api/:path*.',
    ).toBe('https://api.interna:8080/api/:path*');
  });
});
