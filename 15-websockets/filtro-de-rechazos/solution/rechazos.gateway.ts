import { type ArgumentsHost, Catch, type ExceptionFilter, UseFilters } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';
import type { Socket } from 'socket.io';

@Catch(WsException)
export class FiltroDeRechazos implements ExceptionFilter {
  catch(exception: WsException, host: ArgumentsHost) {
    const client = host.switchToWs().getClient<Socket>();
    client.emit('rechazo', { codigo: 'RECHAZADO', detalle: exception.getError() });
  }
}

@UseFilters(FiltroDeRechazos)
@WebSocketGateway()
export class RechazosGateway {
  @SubscribeMessage('pagar')
  pagar(): never {
    throw new WsException('Saldo insuficiente');
  }
}
