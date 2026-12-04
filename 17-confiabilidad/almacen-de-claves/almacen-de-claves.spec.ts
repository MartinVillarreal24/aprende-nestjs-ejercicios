import { idempotencyStoreContract } from '@nestjs/idempotency/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AlmacenDeClaves } from './almacen.js';

// The package ships the contract every store must meet. Each case runs against a fresh store
// and with a fake clock, so expiry tests do not need to wait.
describe('almacen-de-claves', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const casos = idempotencyStoreContract(() => new AlmacenDeClaves(), {
    advanceTime: (ms) => {
      vi.setSystemTime(Date.now() + ms);
    },
  });

  it('el contrato tiene casos que ejecutar', () => {
    expect(casos.length).toBeGreaterThan(5);
  });

  for (const caso of casos) {
    it(caso.name, async () => {
      try {
        await caso.run();
      } catch (error) {
        expect.fail(
          `Tu almacén incumple el contrato en este caso. Repasa acquire, complete, release y extend. Detalle: ${(error as Error).message}`,
        );
      }
    });
  }
});
