import type { ExecutionContext } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ClaveGuard } from './clave.guard.js';

function contexto(tipo: string, headers: Record<string, string> = {}) {
  return {
    getType: () => tipo,
    switchToHttp: () => {
      if (tipo !== 'http') {
        throw new Error('Este contexto no es HTTP');
      }
      return { getRequest: () => ({ headers }) };
    },
  } as unknown as ExecutionContext;
}

describe('guard-por-tipo', () => {
  const guard = new ClaveGuard();

  it('en HTTP exige el encabezado x-clave', () => {
    expect(
      guard.canActivate(contexto('http', { 'x-clave': 'secreta' })),
      'Una petición HTTP con x-clave: secreta debería pasar.',
    ).toBe(true);
    expect(
      guard.canActivate(contexto('http')),
      'Una petición HTTP sin clave no debería pasar.',
    ).toBe(false);
  });

  it('en otros contextos deja pasar', () => {
    let resultado: boolean;
    try {
      resultado = guard.canActivate(contexto('rpc'));
    } catch (error) {
      expect.fail(
        `El guard falla con un mensaje de microservicio: ${String(error)}. Mira primero context.getType().`,
      );
    }

    expect(resultado, 'Un mensaje de microservicio (rpc) debería pasar.').toBe(
      true,
    );
  });
});
