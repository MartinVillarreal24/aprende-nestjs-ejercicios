import {
  type ArgumentMetadata,
  type ArgumentsHost,
  BadRequestException,
  Catch,
  type CallHandler,
  type CanActivate,
  Controller,
  type ExceptionFilter,
  type ExecutionContext,
  ForbiddenException,
  Get,
  HttpException,
  Injectable,
  type MiddlewareConsumer,
  Module,
  type NestInterceptor,
  type NestModule,
  type PipeTransform,
  Query,
} from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { tap, type Observable } from 'rxjs';

// Every piece writes its name here when it runs; the test reads it.
export const registro: string[] = [];

@Injectable()
class MiGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    registro.push('guard');
    if (context.switchToHttp().getRequest<Request>().header('x-bloquear')) {
      throw new ForbiddenException('bloqueado por el guard');
    }
    return true;
  }
}

@Injectable()
class MiInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    registro.push('interceptor:antes');

    return next.handle().pipe(
      tap({
        next: () => registro.push('interceptor:despues'),
        error: () => registro.push('interceptor:error'),
      }),
    );
  }
}

@Injectable()
class MiPipe implements PipeTransform {
  transform(valor: unknown, metadata: ArgumentMetadata) {
    registro.push('pipe');
    return valor;
  }
}

@Catch(HttpException)
class MiFiltro implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    registro.push('filtro');
    host.switchToHttp().getResponse<Response>().status(exception.getStatus()).json({ error: exception.message });
  }
}

@Controller('demo')
class DemoController {
  @Get()
  ver(@Query('dato') dato: string) {
    registro.push('metodo');
    return { dato };
  }
}

@Module({
  controllers: [DemoController],
  providers: [
    { provide: APP_GUARD, useClass: MiGuard },
    { provide: APP_INTERCEPTOR, useClass: MiInterceptor },
    { provide: APP_PIPE, useClass: MiPipe },
    { provide: APP_FILTER, useClass: MiFiltro },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply((req: Request, res: Response, next: NextFunction) => {
        registro.push('middleware');
        next();
      })
      .forRoutes('demo');
  }
}
