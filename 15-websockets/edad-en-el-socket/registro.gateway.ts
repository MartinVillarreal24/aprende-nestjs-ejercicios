import { ParseIntPipe } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';

@WebSocketGateway()
export class RegistroGateway {
  // TODO: if 'edad' is not an integer, the client must receive an 'exception' event whose message is
  // 'La edad debe ser un número entero'. Today ParseIntPipe throws an HTTP error, which a gateway
  // reports as 'Internal server error'. Give the pipe an exceptionFactory that returns a WsException.
  @SubscribeMessage('registrar')
  registrar(@MessageBody('edad', ParseIntPipe) edad: number): string {
    return `Edad registrada: ${edad}`;
  }
}
