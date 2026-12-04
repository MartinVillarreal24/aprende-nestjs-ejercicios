import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { TimeoutError, lastValueFrom, timeout } from 'rxjs';

export const CATALOGO = 'CATALOGO';
export const LIMITE_MS = 300;

@Injectable()
export class ConsultaService {
  constructor(@Inject(CATALOGO) private readonly catalogo: ClientProxy) {}

  /**
   * Asks the catalog for the name of a product ({ cmd: 'nombre' }, payload = id).
   * TODO: give up after LIMITE_MS and throw ServiceUnavailableException('El catálogo no responde')
   * instead of waiting for ever. Any other error must reach the caller untouched.
   */
  consultar(id: number): Promise<string> {
    return lastValueFrom(this.catalogo.send<string>({ cmd: 'nombre' }, id));
  }
}
