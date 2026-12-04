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

  // TODO: si la clave está libre, reserva el bloqueo para `dueno` durante `ttlBloqueo` ms
  // y devuelve { state: 'acquired' }. Si ya hay un registro, devuélvelo:
  // { state: 'in-flight', fingerprint } o { state: 'completed', fingerprint, response }.
  async acquire(
    clave: string,
    dueno: string,
    huella: string,
    ttlBloqueo: number,
  ): Promise<IdempotencyAcquireResult> {
    return { state: 'acquired' };
  }

  // TODO: solo el `dueno` del bloqueo puede completarlo. Convierte el registro en
  // completo (con la respuesta, que caduca tras `ttl` ms) y devuelve true; si no, false.
  async complete(clave: string, dueno: string, respuesta: IdempotencyStoredPayload, ttl: number): Promise<boolean> {
    return false;
  }

  // TODO: solo el `dueno` de un bloqueo en curso puede liberarlo (borrar el registro).
  async release(clave: string, dueno: string): Promise<boolean> {
    return false;
  }

  // TODO: solo el `dueno` de un bloqueo en curso puede renovarlo: caduca `ttlBloqueo` ms desde ahora.
  async extend(clave: string, dueno: string, ttlBloqueo: number): Promise<boolean> {
    return false;
  }
}
