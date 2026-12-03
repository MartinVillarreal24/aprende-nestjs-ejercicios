import { Controller, Get, Module, UseInterceptors } from '@nestjs/common';
import { TiempoInterceptor } from './tiempo.interceptor.js';

@Controller('informes')
@UseInterceptors(TiempoInterceptor)
class InformesController {
  @Get()
  async generar() {
    await new Promise((resolve) => setTimeout(resolve, 40));
    return { listo: true };
  }
}

@Module({ controllers: [InformesController] })
export class AppModule {}
