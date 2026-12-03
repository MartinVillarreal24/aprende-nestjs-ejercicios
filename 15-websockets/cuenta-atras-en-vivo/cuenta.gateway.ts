import { MessageBody, SubscribeMessage, WebSocketGateway, type WsResponse } from '@nestjs/websockets';
import { Observable, interval, map, of, take } from 'rxjs';

@WebSocketGateway()
export class CuentaGateway {
  // TODO: 'cuenta-atras' receives a number n. The client must receive n events called 'tick'
  // (one every 10 ms), with the data n, n - 1, ... 1, and then stop.
  @SubscribeMessage('cuenta-atras')
  cuentaAtras(@MessageBody() n: number): Observable<WsResponse<number>> {
    return of({ event: 'tick', data: 0 });
  }
}
