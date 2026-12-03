import { AsyncLocalStorage } from 'node:async_hooks';
import { setTimeout as esperar } from 'node:timers/promises';
import { Injectable, Module } from '@nestjs/common';

export const almacen = new AsyncLocalStorage<{ transaccion: number }>();

@Injectable()
export class RepositorioService {
  async guardar(dato: string): Promise<string> {
    await esperar(10);
    const tx = almacen.getStore()?.transaccion;
    return tx === undefined ? `${dato}: sin transacción` : `${dato}: tx-${tx}`;
  }
}

@Injectable()
export class TransaccionService {
  private contador = 0;

  // `trabajo` and everything it calls see this transaction number.
  async ejecutar<T>(trabajo: () => Promise<T>): Promise<T> {
    this.contador += 1;
    return almacen.run({ transaccion: this.contador }, trabajo);
  }
}

@Module({
  providers: [RepositorioService, TransaccionService],
})
export class AppModule {}
