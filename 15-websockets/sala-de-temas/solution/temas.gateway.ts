import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

@WebSocketGateway()
export class TemasGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('suscribir')
  async suscribir(@MessageBody() tema: string, @ConnectedSocket() client: Socket): Promise<string> {
    await client.join(tema);
    return 'ok';
  }

  @SubscribeMessage('publicar')
  publicar(@MessageBody() mensaje: { tema: string; texto: string }): void {
    this.server.to(mensaje.tema).emit('noticia', mensaje.texto);
  }
}
