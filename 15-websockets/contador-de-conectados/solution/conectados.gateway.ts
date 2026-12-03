import { type OnGatewayConnection, type OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import type { Server } from 'socket.io';

@WebSocketGateway()
export class ConectadosGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection() {
    this.avisar();
  }

  handleDisconnect() {
    this.avisar();
  }

  private avisar() {
    this.server.emit('conectados', this.server.sockets.sockets.size);
  }
}
