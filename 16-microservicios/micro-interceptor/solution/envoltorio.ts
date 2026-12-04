import { type CallHandler, type ExecutionContext, Controller, Injectable, type NestInterceptor, UseInterceptors } from '@nestjs/common';
import { MessagePattern, Payload, type TcpContext } from '@nestjs/microservices';
import { type Observable, map } from 'rxjs';

/**
 * Wraps whatever a handler returns as { datos, patron }, where patron is the pattern of the message.
 */
@Injectable()
export class EnvoltorioInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const patron = context.switchToRpc().getContext<TcpContext>().getPattern();
    return next.handle().pipe(map((datos) => ({ datos, patron })));
  }
}

@Controller()
@UseInterceptors(EnvoltorioInterceptor)
export class SaludosController {
  @MessagePattern('saludar')
  saludar(@Payload() nombre: string): string {
    return `hola ${nombre}`;
  }

  @MessagePattern('contar')
  contar(@Payload() hasta: number): number[] {
    return Array.from({ length: hasta }, (_, i) => i + 1);
  }
}
