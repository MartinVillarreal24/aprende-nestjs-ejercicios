import { ArgumentsHost, Catch, Controller, Get, HttpException, Module, type ExceptionFilter } from '@nestjs/common';
import { APP_FILTER, HttpAdapterHost } from '@nestjs/core';

// Exercise: this filter turns every error into { statusCode, ruta }. It works on Express,
// but it touches Express's response object directly, so it breaks on Fastify.
// Rewrite catch() so the same filter works on any HTTP adapter: ask the adapter
// (HttpAdapterHost) to build the response instead of calling methods of `res`.
@Catch()
export class FiltroGeneral implements ExceptionFilter {
  constructor(private readonly adaptador: HttpAdapterHost) {}

  catch(excepcion: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const estado = excepcion instanceof HttpException ? excepcion.getStatus() : 500;
    http.getResponse().status(estado).json({ statusCode: estado, ruta: http.getRequest().url });
  }
}

@Controller()
export class AppController {
  @Get('falla')
  falla() {
    throw new Error('no debe verse');
  }
}

@Module({
  controllers: [AppController],
  providers: [{ provide: APP_FILTER, useClass: FiltroGeneral }],
})
export class AppModule {}
