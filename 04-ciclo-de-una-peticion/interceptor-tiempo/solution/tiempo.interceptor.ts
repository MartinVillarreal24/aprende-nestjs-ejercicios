import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import type { Response } from 'express';
import { type Observable, tap } from 'rxjs';

@Injectable()
export class TiempoInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const inicio = Date.now();
    const res = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(tap(() => res.setHeader('X-Tiempo-Ms', String(Date.now() - inicio))));
  }
}
