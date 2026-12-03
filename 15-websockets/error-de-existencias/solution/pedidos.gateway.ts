import { MessageBody, SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';

const EXISTENCIAS = 5;

@WebSocketGateway()
export class PedidosGateway {
  @SubscribeMessage('pedir')
  pedir(@MessageBody() pedido: { cantidad: number }) {
    if (pedido.cantidad > EXISTENCIAS) {
      throw new WsException(`Solo quedan ${EXISTENCIAS} unidades`);
    }
    return { aceptado: pedido.cantidad };
  }
}
