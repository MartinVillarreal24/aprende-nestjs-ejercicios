import { Injectable, Module, Scope } from '@nestjs/common';
import { ContextIdFactory, ModuleRef } from '@nestjs/core';

let emitidos = 0;

@Injectable({ scope: Scope.TRANSIENT })
export class ReciboService {
  readonly numero = ++emitidos;
}

@Injectable()
export class EmisorService {
  constructor(private readonly moduleRef: ModuleRef) {}

  // Exercise: return the numbers of three receipts. The first two must be the
  // same instance (they share a context); the third must be a new one.
  async emitir(): Promise<number[]> {
    const primero = this.moduleRef.get(ReciboService);
    const segundo = this.moduleRef.get(ReciboService);
    const tercero = this.moduleRef.get(ReciboService);
    return [primero.numero, segundo.numero, tercero.numero];
  }
}

@Module({
  providers: [ReciboService, EmisorService],
})
export class AppModule {}
