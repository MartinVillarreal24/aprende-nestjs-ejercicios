import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor, UseInterceptors } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import { map } from 'rxjs';

@Injectable()
export class EnvoltorioInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const evento = context.switchToWs().getPattern();
    return next.handle().pipe(map((datos) => ({ evento, datos })));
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
