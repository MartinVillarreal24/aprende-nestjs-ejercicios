import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import type { Socket } from 'socket.io';

@WebSocketGateway()
export class CalculadoraGateway {
  // TODO: 'sumar' receives { a, b } and answers with a + b.
  // Read each number with its own @MessageBody('a') and @MessageBody('b').

  // TODO: 'mi-id' answers with the id of the socket that asked (use @ConnectedSocket()).
}
