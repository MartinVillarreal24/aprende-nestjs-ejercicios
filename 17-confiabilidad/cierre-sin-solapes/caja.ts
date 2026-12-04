import { Injectable } from '@nestjs/common';
import { LockNotAcquiredError, Locks } from '@nestjs/locks';

@Injectable()
export class CajaService {
  cierres = 0;

  constructor(private readonly locks: Locks) {}

  // Closing the till is slow and must not run twice at the same time.
  // TODO: haz que dos cierres simultáneos no se pisen. Mientras uno está en curso,
  // el otro debe devolver 'ya-en-curso' sin ejecutar el cierre. Usa el bloqueo 'cierre-de-caja'.
  async cerrar(): Promise<'cerrada' | 'ya-en-curso'> {
    this.cierres++;
    await new Promise((resolver) => setTimeout(resolver, 50));
    return 'cerrada';
  }
}
