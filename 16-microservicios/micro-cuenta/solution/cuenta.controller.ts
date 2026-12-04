import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { Observable, from } from 'rxjs';

@Controller()
export class CuentaController {
  /**
   * Answers the pattern 'cuenta' with a stream: for { desde: 3 } the client receives
   * 3, then 2, then 1, as three separate values (and then the stream ends).
   */
  @MessagePattern('cuenta')
  cuenta(@Payload() peticion: { desde: number }): Observable<number> {
    return from(Array.from({ length: peticion.desde }, (_, i) => peticion.desde - i));
  }
}
