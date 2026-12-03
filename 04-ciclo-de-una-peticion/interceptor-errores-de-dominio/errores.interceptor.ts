import { type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import type { Observable } from 'rxjs';

export class SinStockError extends Error {
  constructor(readonly producto: string) {
    super(`Sin stock: ${producto}`);
  }
}

@Injectable()
export class ErroresInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    // Exercise: turn SinStockError into ConflictException(error.message); let other errors through unchanged
    return next.handle();
  }
}
