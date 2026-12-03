import { MessageBody, SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';

const EXISTENCIAS = 5;

@WebSocketGateway()
export class PedidosGateway {
  // TODO: 'pedir' receives { cantidad }. If cantidad is greater than EXISTENCIAS,
  // reject the request with a WsException whose message is 'Solo quedan 5 unidades'.
  // Otherwise answer { aceptado: cantidad }.
  @SubscribeMessage('pedir')
  pedir(@MessageBody() pedido: { cantidad: number }) {
    return { aceptado: pedido.cantidad };
  }
}
