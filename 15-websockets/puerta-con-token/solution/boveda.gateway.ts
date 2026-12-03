import { type CanActivate, type ExecutionContext, Injectable, UseGuards } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import type { Socket } from 'socket.io';

@Injectable()
export class TokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const client = context.switchToWs().getClient<Socket>();
    return client.handshake.auth.token === 'secreto';
  }
}

@UseGuards(TokenGuard)
@WebSocketGateway()
export class BovedaGateway {
  @SubscribeMessage('abrir')
  abrir(): string {
    return 'contenido de la bóveda';
  }
}
