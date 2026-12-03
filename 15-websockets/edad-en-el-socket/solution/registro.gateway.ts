import { ParseIntPipe } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';

@WebSocketGateway()
export class RegistroGateway {
  @SubscribeMessage('registrar')
  registrar(
    @MessageBody(
      'edad',
      new ParseIntPipe({ exceptionFactory: () => new WsException('La edad debe ser un número entero') }),
    )
    edad: number,
  ): string {
    return `Edad registrada: ${edad}`;
  }
}
