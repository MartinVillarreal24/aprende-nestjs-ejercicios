import { type CanActivate, type ExecutionContext, Injectable, UseGuards } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import type { Socket } from 'socket.io';

@Injectable()
export class TokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // TODO: only let through the clients that connected with { auth: { token: 'secreto' } }.
    // The socket is context.switchToWs().getClient<Socket>() and the handshake data is client.handshake.auth.
    return true;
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
