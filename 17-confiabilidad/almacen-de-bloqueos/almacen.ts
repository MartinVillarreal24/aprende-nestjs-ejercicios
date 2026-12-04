import type { LockAcquireResult, LockStore } from '@nestjs/locks';

type Bloqueo = { dueno: string | null; caducaEn: number };

// A lock store that keeps everything in memory. Use `Date.now()` for the clock.
export class AlmacenDeBloqueos implements LockStore {
  private readonly bloqueos = new Map<string, Bloqueo>();
  // Fencing tokens grow with every acquisition, whatever the key.
  private ultimoToken = 0;

  // TODO: si la clave está libre (nunca se usó, se liberó o caducó), reserva el bloqueo para
  // `dueno` durante `ttl` ms y devuelve { acquired: true, fencingToken } con un token MAYOR
  // que todos los anteriores. Si otro dueño lo tiene vivo, devuelve { acquired: false }.
  async acquire(clave: string, dueno: string, ttl: number): Promise<LockAcquireResult> {
    return { acquired: false };
  }

  // TODO: solo el dueño de un bloqueo vivo puede renovarlo: caduca `ttl` ms desde ahora.
  async renew(clave: string, dueno: string, ttl: number): Promise<boolean> {
    return false;
  }

  // TODO: solo el dueño de un bloqueo vivo puede liberarlo. Se conserva la entrada, sin dueño.
  async release(clave: string, dueno: string): Promise<boolean> {
    return false;
  }
}
