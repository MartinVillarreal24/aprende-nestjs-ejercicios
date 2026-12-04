import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { TimeoutError, catchError, lastValueFrom, throwError, timeout } from 'rxjs';

export const CATALOGO = 'CATALOGO';
export const LIMITE_MS = 300;

@Injectable()
export class ConsultaService {
  constructor(@Inject(CATALOGO) private readonly catalogo: ClientProxy) {}

  /**
   * Asks the catalog for the name of a product ({ cmd: 'nombre' }, payload = id).
   * Gives up after LIMITE_MS with a 503 instead of waiting for ever; any other error reaches the caller untouched.
   */
  consultar(id: number): Promise<string> {
    return lastValueFrom(
      this.catalogo.send<string>({ cmd: 'nombre' }, id).pipe(
        timeout(LIMITE_MS),
        catchError((error) =>
          throwError(() =>
            error instanceof TimeoutError ? new ServiceUnavailableException('El catálogo no responde') : error,
          ),
        ),
      ),
    );
  }
}
