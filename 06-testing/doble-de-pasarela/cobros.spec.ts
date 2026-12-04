import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { CobrosService, PasarelaService } from './cobros.js';

// Exercise: the real PasarelaService throws an error: replace it with a double
// (with providers: [{ provide: ..., useValue: ... }] or with overrideProvider)
// and write the tests for CobrosService (see cobros.ts).
// Cover: what is sent to the gateway, the returned id, a rejected charge and
// an amount that is not greater than 0 (the gateway must not be called).
describe('CobrosService', () => {
  it.todo('cobra al cliente y devuelve el id del cobro');
});
