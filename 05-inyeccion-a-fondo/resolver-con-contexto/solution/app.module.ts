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

  // The first two receipts share a context; the third has its own.
  async emitir(): Promise<number[]> {
    const compartido = ContextIdFactory.create();
    const primero = await this.moduleRef.resolve(ReciboService, compartido);
    const segundo = await this.moduleRef.resolve(ReciboService, compartido);
    const tercero = await this.moduleRef.resolve(ReciboService);
    return [primero.numero, segundo.numero, tercero.numero];
  }
}

@Module({
  providers: [ReciboService, EmisorService],
})
export class AppModule {}
