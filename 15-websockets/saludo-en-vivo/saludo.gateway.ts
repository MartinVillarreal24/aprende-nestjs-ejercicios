import { MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';

@WebSocketGateway()
export class SaludoGateway {
  // TODO: handle the event 'saludar'. The client sends a name and must get back 'Hola, <name>'.
}
