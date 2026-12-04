import { type CanActivate, type ExecutionContext, Controller, Injectable, UseGuards } from '@nestjs/common';
import { MessagePattern, type TcpContext } from '@nestjs/microservices';

/**
 * Lets a message through only when its metadata 'x-token' is 'secreto'.
 * Returning false makes Nest answer with an RpcException: 'Forbidden resource'.
 */
@Injectable()
export class TokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const metadata = context.switchToRpc().getContext<TcpContext>().getMetadata();
    return metadata?.['x-token'] === 'secreto';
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
