import type {
  IdempotencyAcquireResult,
  IdempotencyStore,
  IdempotencyStoredPayload,
} from '@nestjs/idempotency';

type Registro =
  | { estado: 'en-curso'; huella: string; dueno: string; caducaEn: number }
  | { estado: 'completo'; huella: string; respuesta: IdempotencyStoredPayload; caducaEn: number };

// A store that keeps its records in a Map. Use `Date.now()` for the clock.
export class AlmacenDeClaves implements IdempotencyStore {
  private readonly registros = new Map<string, Registro>();

  // Returns the live record of a key (an expired one counts as missing).
  private leer(clave: string): Registro | undefined {
    const registro = this.registros.get(clave);
    if (registro && registro.caducaEn <= Date.now()) {
      this.registros.delete(clave);
      return undefined;
    }
    return registro;
  }

  async acquire(
    clave: string,
    dueno: string,
    huella: string,
    ttlBloqueo: number,
  ): Promise<IdempotencyAcquireResult> {
    const existente = this.leer(clave);
    if (existente?.estado === 'completo') {
      return {
        state: 'completed',
        fingerprint: existente.huella,
        response: structuredClone(existente.respuesta),
      };
    }
    if (existente?.estado === 'en-curso') {
      return { state: 'in-flight', fingerprint: existente.huella };
    }
    this.registros.set(clave, { estado: 'en-curso', huella, dueno, caducaEn: Date.now() + ttlBloqueo });
    return { state: 'acquired' };
  }

  async complete(clave: string, dueno: string, respuesta: IdempotencyStoredPayload, ttl: number): Promise<boolean> {
    const existente = this.leer(clave);
    if (existente?.estado !== 'en-curso' || existente.dueno !== dueno) return false;
    this.registros.set(clave, {
      estado: 'completo',
      huella: existente.huella,
      respuesta: structuredClone(respuesta),
      caducaEn: Date.now() + ttl,
    });
    return true;
  }

  async release(clave: string, dueno: string): Promise<boolean> {
    const existente = this.leer(clave);
    if (existente?.estado !== 'en-curso' || existente.dueno !== dueno) return false;
    this.registros.delete(clave);
    return true;
  }

  async extend(clave: string, dueno: string, ttlBloqueo: number): Promise<boolean> {
    const existente = this.leer(clave);
    if (existente?.estado !== 'en-curso' || existente.dueno !== dueno) return false;
    existente.caducaEn = Date.now() + ttlBloqueo;
    return true;
  }
}
