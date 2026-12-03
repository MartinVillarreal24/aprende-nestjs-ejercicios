import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';

// TODO: this gateway must live in the namespace 'tienda' (the URL path /tienda),
// not in the default namespace. Pass the option to @WebSocketGateway().
@WebSocketGateway()
export class TiendaGateway {
  @SubscribeMessage('estado')
  estado(): string {
    return 'abierta';
  }
}
