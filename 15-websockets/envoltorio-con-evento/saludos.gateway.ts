import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor, UseInterceptors } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import { map } from 'rxjs';

@Injectable()
export class EnvoltorioInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    // TODO: wrap what the handler returns as { evento, datos }, where evento is the name of the
    // message being handled (context.switchToWs().getPattern()) and datos is the original value.
    return next.handle();
  }
}

@UseInterceptors(EnvoltorioInterceptor)
@WebSocketGateway()
export class SaludosGateway {
  @SubscribeMessage('saludar')
  saludar(@MessageBody() nombre: string): string {
    return `Hola, ${nombre}`;
  }

  @SubscribeMessage('despedir')
  despedir(@MessageBody() nombre: string): string {
    return `Adiós, ${nombre}`;
  }
}
