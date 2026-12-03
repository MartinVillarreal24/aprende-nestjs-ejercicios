import { ExecutionContext } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { TokenGuard } from './token.guard.js';

function contextoConCabeceras(headers: Record<string, string>): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ headers }) }),
  } as unknown as ExecutionContext;
}

describe('TokenGuard', () => {
  const guard = new TokenGuard();

  it('deja pasar con el token correcto', () => {
    expect(guard.canActivate(contextoConCabeceras({ authorization: 'Bearer abc123' }))).toBe(true);
  });

  it('bloquea un token incorrecto', () => {
    expect(guard.canActivate(contextoConCabeceras({ authorization: 'Bearer otro' }))).toBe(false);
  });

  it('bloquea si falta la cabecera', () => {
    expect(guard.canActivate(contextoConCabeceras({}))).toBe(false);
  });

  it('bloquea un valor sin la palabra Bearer', () => {
    expect(guard.canActivate(contextoConCabeceras({ authorization: 'abc123' }))).toBe(false);
  });

  it('exige Bearer con la B mayúscula', () => {
    expect(guard.canActivate(contextoConCabeceras({ authorization: 'bearer abc123' }))).toBe(false);
  });
});
