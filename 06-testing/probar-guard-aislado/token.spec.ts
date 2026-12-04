import { ExecutionContext } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { TokenGuard } from './token.guard.js';

// A fake ExecutionContext that only knows how to give the request headers.
function contextoConCabeceras(headers: Record<string, string>): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ headers }) }),
  } as unknown as ExecutionContext;
}

// Exercise: test TokenGuard directly, without Nest or HTTP (see token.guard.ts).
// Cover: the right token, a wrong token, a missing header, a value without
// the word Bearer and the word Bearer written in lowercase.
describe('TokenGuard', () => {
  it.todo('deja pasar con el token correcto');
});
