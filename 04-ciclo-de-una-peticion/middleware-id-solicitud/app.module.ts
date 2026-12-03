import { Controller, Get, type MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { idSolicitud } from './id-solicitud.middleware.js';

@Controller('tareas')
class TareasController {
  @Get()
  listar() {
    return ['Aprender middleware'];
  }
}

@Module({ controllers: [TareasController] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(idSolicitud).forRoutes(TareasController);
  }
}
