import { type OnGatewayConnection, type OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import type { Server } from 'socket.io';

@WebSocketGateway()
export class ConectadosGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // TODO: whenever someone connects or disconnects, tell EVERYONE how many clients are
  // connected with the event 'conectados' (the data is the number).
  // `this.server.sockets.sockets` is a Map with the connected sockets.
  handleConnection() {}

  handleDisconnect() {}
}
