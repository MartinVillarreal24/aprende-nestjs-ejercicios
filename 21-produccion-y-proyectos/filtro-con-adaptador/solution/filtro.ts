import { ArgumentsHost, Catch, Controller, Get, HttpException, Module, type ExceptionFilter } from '@nestjs/common';
import { APP_FILTER, HttpAdapterHost } from '@nestjs/core';

@Catch()
export class FiltroGeneral implements ExceptionFilter {
  constructor(private readonly adaptador: HttpAdapterHost) {}

  catch(excepcion: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.adaptador;
    const http = host.switchToHttp();
    const estado = excepcion instanceof HttpException ? excepcion.getStatus() : 500;
    httpAdapter.reply(
      http.getResponse(),
      { statusCode: estado, ruta: httpAdapter.getRequestUrl(http.getRequest()) },
      estado,
    );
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
