import type { LockAcquireResult, LockStore } from '@nestjs/locks';

type Bloqueo = { dueno: string | null; caducaEn: number };

// A lock store that keeps everything in memory. Use `Date.now()` for the clock.
export class AlmacenDeBloqueos implements LockStore {
  private readonly bloqueos = new Map<string, Bloqueo>();
  // Fencing tokens grow with every acquisition, whatever the key.
  private ultimoToken = 0;

  private vivo(clave: string, dueno: string) {
    const bloqueo = this.bloqueos.get(clave);
    return bloqueo && bloqueo.dueno === dueno && bloqueo.caducaEn > Date.now() ? bloqueo : undefined;
  }

  async acquire(clave: string, dueno: string, ttl: number): Promise<LockAcquireResult> {
    const actual = this.bloqueos.get(clave);
    if (actual && actual.dueno !== null && actual.caducaEn > Date.now()) return { acquired: false };
    this.bloqueos.set(clave, { dueno, caducaEn: Date.now() + ttl });
    return { acquired: true, fencingToken: ++this.ultimoToken };
  }

  async renew(clave: string, dueno: string, ttl: number): Promise<boolean> {
    const bloqueo = this.vivo(clave, dueno);
    if (!bloqueo) return false;
    bloqueo.caducaEn = Date.now() + ttl;
    return true;
  }

  async release(clave: string, dueno: string): Promise<boolean> {
    const bloqueo = this.vivo(clave, dueno);
    if (!bloqueo) return false;
    bloqueo.dueno = null;
    return true;
  }
}
