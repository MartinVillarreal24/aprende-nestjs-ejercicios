import { ConnectedSocket, MessageBody, type OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from '@nestjs/websockets';
import type { Namespace, Socket } from 'socket.io';
import { ChatService, type Mensaje } from './chat.service.js';

// Already finished: you only edit chat.service.ts.
@WebSocketGateway({ namespace: 'chat' })
export class ChatGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server: Namespace;

  constructor(private readonly chat: ChatService) {}

  @SubscribeMessage('unirse')
  async unirse(
    @MessageBody() datos: { nombre: string; sala: string },
    @ConnectedSocket() client: Socket,
  ): Promise<{ historial: Mensaje[] }> {
    const historial = this.chat.unirse(client.id, datos.nombre, datos.sala);
    await client.join(datos.sala);
    client.to(datos.sala).emit('sistema', `${datos.nombre} entró en la sala`);
    return { historial };
  }

  @SubscribeMessage('mensaje')
  mensaje(@MessageBody() texto: string, @ConnectedSocket() client: Socket): void {
    const usuario = this.chat.usuario(client.id);
    if (!usuario) {
      throw new WsException('Primero únete a una sala');
    }
    const mensaje = this.chat.guardar(usuario.sala, usuario.nombre, texto);
    this.server.to(usuario.sala).emit('mensaje', mensaje);
  }

  handleDisconnect(client: Socket): void {
    const usuario = this.chat.salir(client.id);
    if (usuario) {
      this.server.to(usuario.sala).emit('sistema', `${usuario.nombre} salió de la sala`);
    }
  }
}
