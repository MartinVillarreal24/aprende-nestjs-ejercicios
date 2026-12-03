import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import type { Socket } from 'socket.io';

@WebSocketGateway()
export class CalculadoraGateway {
  @SubscribeMessage('sumar')
  sumar(@MessageBody('a') a: number, @MessageBody('b') b: number): number {
    return a + b;
  }

  @SubscribeMessage('mi-id')
  miId(@ConnectedSocket() client: Socket): string {
    return client.id;
  }
}
