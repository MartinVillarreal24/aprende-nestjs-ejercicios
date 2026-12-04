import { Injectable } from '@nestjs/common';
import { LockNotAcquiredError, Locks } from '@nestjs/locks';

@Injectable()
export class CajaService {
  cierres = 0;

  constructor(private readonly locks: Locks) {}

  async cerrar(): Promise<'cerrada' | 'ya-en-curso'> {
    try {
      return await this.locks.withLock('cierre-de-caja', async () => {
        this.cierres++;
        await new Promise((resolver) => setTimeout(resolver, 50));
        return 'cerrada' as const;
      });
    } catch (error) {
      if (error instanceof LockNotAcquiredError) return 'ya-en-curso';
      throw error;
    }
  }
}
