import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';

@WebSocketGateway({ namespace: 'tienda' })
export class TiendaGateway {
  @SubscribeMessage('estado')
  estado(): string {
    return 'abierta';
  }
}
