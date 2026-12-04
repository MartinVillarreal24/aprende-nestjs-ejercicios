import { MessageBody, SubscribeMessage, WebSocketGateway, type WsResponse } from '@nestjs/websockets';

@WebSocketGateway()
export class PingGateway {
  @SubscribeMessage('ping')
  ping(@MessageBody() texto: string): WsResponse<string> {
    return { event: 'pong', data: texto };
  }
}
