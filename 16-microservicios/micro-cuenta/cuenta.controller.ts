import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { Observable, of } from 'rxjs';

@Controller()
export class CuentaController {
  /**
   * TODO: answer the pattern 'cuenta' with a stream: for { desde: 3 } the client must receive
   * 3, then 2, then 1, as three separate values (and then the stream ends).
   */
  @MessagePattern('cuenta')
  cuenta(@Payload() peticion: { desde: number }): Observable<number> {
    return of(peticion.desde);
  }
}
