import { ConflictException, type CallHandler, type ExecutionContext, Injectable, type NestInterceptor } from '@nestjs/common';
import { catchError, type Observable, throwError } from 'rxjs';

export class SinStockError extends Error {
  constructor(readonly producto: string) {
    super(`Sin stock: ${producto}`);
  }
}

@Injectable()
export class ErroresInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      catchError((error) =>
        throwError(() => (error instanceof SinStockError ? new ConflictException(error.message) : error)),
      ),
    );
  }
}
