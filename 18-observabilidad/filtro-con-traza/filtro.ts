import {
  type ArgumentsHost,
  Catch,
  Controller,
  type ExceptionFilter,
  Get,
  HttpException,
  Injectable,
  type MiddlewareConsumer,
  Module,
  type NestMiddleware,
  type NestModule,
  NotFoundException,
} from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { context, trace } from '@opentelemetry/api';
import type { NextFunction, Request, Response } from 'express';

@Catch()
export class ErroresConTrazaFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const estado = exception instanceof HttpException ? exception.getStatus() : 500;

    // TODO: con el tramo activo (trace.getActiveSpan()):
    //  - guarda siempre el atributo 'http.response.status_code' con el estado;
    //  - solo si el estado es 500 o más: recordException(exception) y estado ERROR.
    //  Un 404 o un 400 son respuestas esperadas: no son un fallo de la aplicación.

    res.status(estado).json({ statusCode: estado });
  }
}

// Hace lo que haría la instrumentación HTTP: un tramo por petición, activo mientras dura.
@Injectable()
export class TramoPorPeticionMiddleware implements NestMiddleware {
  use(_req: Request, res: Response, next: NextFunction) {
    const tramo = trace.getTracer('tienda').startSpan('peticion');
    res.on('finish', () => tramo.end());
    context.with(trace.setSpan(context.active(), tramo), () => next());
  }
}

@Controller()
export class PruebasController {
  @Get('falla')
  falla() {
    throw new Error('la base de datos no responde');
  }

  @Get('no-hay')
  noHay() {
    throw new NotFoundException('No existe');
  }
}

@Module({
  controllers: [PruebasController],
  providers: [{ provide: APP_FILTER, useClass: ErroresConTrazaFilter }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TramoPorPeticionMiddleware).forRoutes('{*path}');
  }
}
