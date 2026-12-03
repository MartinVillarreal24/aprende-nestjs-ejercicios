import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

@WebSocketGateway()
export class TemasGateway {
  @WebSocketServer()
  server: Server;

  // TODO: 'suscribir' receives a topic name; put the socket in a room with that name
  // and answer 'ok'.
  @SubscribeMessage('suscribir')
  suscribir(@MessageBody() tema: string, @ConnectedSocket() client: Socket): string {
    return 'ok';
  }

  // TODO: 'publicar' receives { tema, texto }; send the event 'noticia' (data: the text)
  // only to the clients subscribed to that topic.
  @SubscribeMessage('publicar')
  publicar(@MessageBody() mensaje: { tema: string; texto: string }): void {}
}
