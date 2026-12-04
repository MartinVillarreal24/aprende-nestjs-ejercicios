import { lockStoreContract } from '@nestjs/locks/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AlmacenDeBloqueos } from './almacen.js';

// The package ships the contract every lock store must meet. Each case runs against a fresh store
// and a fake clock, so the expiry tests do not need to wait.
describe('almacen-de-bloqueos', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const casos = lockStoreContract(() => new AlmacenDeBloqueos(), {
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
          `Tu almacén incumple el contrato en este caso. Repasa acquire, renew y release. Detalle: ${(error as Error).message}`,
        );
      }
    });
  }
});
