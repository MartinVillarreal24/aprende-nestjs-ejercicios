import { MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';

@WebSocketGateway()
export class SaludoGateway {
  @SubscribeMessage('saludar')
  saludar(@MessageBody() nombre: string): string {
    return `Hola, ${nombre}`;
  }
}
