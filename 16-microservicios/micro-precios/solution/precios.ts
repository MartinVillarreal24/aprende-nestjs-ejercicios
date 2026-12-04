import { Inject, Injectable, Module } from '@nestjs/common';
import { ClientProxy, ClientsModule, Transport } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

export const CATALOGO = 'CATALOGO';

@Injectable()
export class PreciosService {
  constructor(@Inject(CATALOGO) private readonly catalogo: ClientProxy) {}

  /** Asks the catalog service for the price of a product: pattern { cmd: 'precio' }, payload = the id. */
  precioDe(id: number): Promise<number> {
    return lastValueFrom(this.catalogo.send<number>({ cmd: 'precio' }, id));
  }
}

/** Builds the module that talks to a catalog service listening on 127.0.0.1:<puerto> over TCP. */
export function crearModulo(puerto: number) {
  @Module({
    imports: [
      ClientsModule.register([
        { name: CATALOGO, transport: Transport.TCP, options: { host: '127.0.0.1', port: puerto } },
      ]),
    ],
    providers: [PreciosService],
    exports: [PreciosService],
  })
  class PreciosModule {}

  return PreciosModule;
}
