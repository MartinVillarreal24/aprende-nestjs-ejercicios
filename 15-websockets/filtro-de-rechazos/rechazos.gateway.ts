import { type ArgumentsHost, Catch, type ExceptionFilter, UseFilters } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';
import type { Socket } from 'socket.io';

@Catch(WsException)
export class FiltroDeRechazos implements ExceptionFilter {
  catch(exception: WsException, host: ArgumentsHost) {
    // TODO: send the client that caused the error an event called 'rechazo'
    // with the data { codigo: 'RECHAZADO', detalle: <the error of the exception> }.
    // Get the client with host.switchToWs().getClient<Socket>(); exception.getError() is the content.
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
