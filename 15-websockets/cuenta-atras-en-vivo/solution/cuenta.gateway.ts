import { MessageBody, SubscribeMessage, WebSocketGateway, type WsResponse } from '@nestjs/websockets';
import { Observable, interval, map, take } from 'rxjs';

@WebSocketGateway()
export class CuentaGateway {
  @SubscribeMessage('cuenta-atras')
  cuentaAtras(@MessageBody() n: number): Observable<WsResponse<number>> {
    return interval(10).pipe(
      take(n),
      map((i) => ({ event: 'tick', data: n - i })),
    );
  }
}
