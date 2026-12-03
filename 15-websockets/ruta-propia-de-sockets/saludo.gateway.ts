import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';

@WebSocketGateway()
export class SaludoGateway {
  @SubscribeMessage('hola')
  hola(): string {
    return 'hola desde la ruta propia';
  }
}
