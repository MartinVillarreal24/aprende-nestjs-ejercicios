import { Inject, Injectable, Module } from '@nestjs/common';
import { ClientProxy, ClientsModule, Transport } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

export const CATALOGO = 'CATALOGO';

@Injectable()
export class PreciosService {
  constructor(@Inject(CATALOGO) private readonly catalogo: ClientProxy) {}

  /** Asks the catalog service for the price of a product: pattern { cmd: 'precio' }, payload = the id. */
  precioDe(id: number): Promise<number> {
    // TODO: send the request with this.catalogo.send(...) and turn the Observable into a Promise.
    throw new Error('Todavía no está implementado');
  }
}

/** Builds the module that talks to a catalog service listening on 127.0.0.1:<puerto> over TCP. */
export function crearModulo(puerto: number) {
  @Module({
    // TODO: register a client with the injection token CATALOGO (see ClientsModule.register).
    providers: [PreciosService],
    exports: [PreciosService],
  })
  class PreciosModule {}

  return PreciosModule;
}
