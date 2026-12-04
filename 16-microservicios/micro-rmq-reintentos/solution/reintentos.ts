import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import type { RmqContext } from '@nestjs/microservices';
import { type Observable, catchError, defer, ignoreElements, tap } from 'rxjs';

export const COLA = 'tareas';
export const MAX_INTENTOS = 3;

/**
 * Settles the RabbitMQ message of an event handler:
 *  - the handler succeeded            -> channel.ack(message)
 *  - it failed and intento < MAX_INTENTOS -> publish a copy to COLA with the header 'x-intento' = intento + 1
 *    (keep the original headers), wait for channel.waitForConfirms(), then ack the original
 *  - it failed on the last attempt    -> channel.nack(message, false, false) (to the dead-letter queue)
 * `intento` is the header 'x-intento' of the message (1 when it has none).
 * The interceptor never lets the error reach Nest.
 */
@Injectable()
export class ReintentosInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const rmq = context.switchToRpc().getContext<RmqContext>();
    const canal = rmq.getChannelRef();
    const mensaje = rmq.getMessage();
    const intento = Number(mensaje.properties.headers?.['x-intento'] ?? 1);

    return next.handle().pipe(
      tap({ complete: () => canal.ack(mensaje) }),
      catchError(() =>
        defer(async () => {
          if (intento >= MAX_INTENTOS) {
            canal.nack(mensaje, false, false);
            return;
          }
          canal.sendToQueue(COLA, mensaje.content, {
            ...mensaje.properties,
            headers: { ...mensaje.properties.headers, 'x-intento': intento + 1 },
          });
          await canal.waitForConfirms();
          canal.ack(mensaje);
        }).pipe(ignoreElements()),
      ),
    );
  }
}
