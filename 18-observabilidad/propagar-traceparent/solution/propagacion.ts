import { Controller, Get, Injectable, Module, type MiddlewareConsumer, type NestMiddleware, type NestModule } from '@nestjs/common';
import { context, propagation, trace } from '@opentelemetry/api';
import type { NextFunction, Request, Response } from 'express';

const tracer = trace.getTracer('tienda');

// Client side: copies the active trace context (the `traceparent` header) into `cabeceras`.
export function inyectarContexto(cabeceras: Record<string, string> = {}): Record<string, string> {
  propagation.inject(context.active(), cabeceras);
  return cabeceras;
}

// Server side: makes whatever happens next run inside the context that arrived in the headers.
@Injectable()
export class ExtraerContextoMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    const remoto = propagation.extract(context.active(), req.headers);
    context.with(remoto, () => next());
  }
}

@Controller()
export class PedidosController {
  @Get('pedidos')
  listar() {
    return tracer.startActiveSpan('servidor.pedidos', (tramo) => {
      tramo.end();
      return { ok: true };
    });
  }
}

@Module({ controllers: [PedidosController] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(ExtraerContextoMiddleware).forRoutes('{*path}');
  }
}
