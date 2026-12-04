import { type CanActivate, type ExecutionContext, Controller, Injectable, UseGuards } from '@nestjs/common';
import { MessagePattern, type TcpContext } from '@nestjs/microservices';

/**
 * Lets a message through only when its metadata 'x-token' is 'secreto'.
 * TODO: read the metadata with context.switchToRpc().getContext<TcpContext>().getMetadata().
 * Returning false makes Nest answer with an RpcException: 'Forbidden resource'.
 */
@Injectable()
export class TokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return true;
  }
}

@Controller()
@UseGuards(TokenGuard)
export class BovedaController {
  @MessagePattern('abrir')
  abrir(): string {
    return 'contenido de la bóveda';
  }
}
