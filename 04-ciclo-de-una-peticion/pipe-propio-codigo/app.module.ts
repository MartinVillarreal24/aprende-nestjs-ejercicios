import { Controller, Get, Module, Query } from '@nestjs/common';
import { CodigoPipe } from './codigo.pipe.js';

@Controller('aeropuertos')
class AeropuertosController {
  @Get()
  buscar(@Query('codigo', CodigoPipe) codigo: string) {
    return { codigo };
  }
}

@Module({ controllers: [AeropuertosController] })
export class AppModule {}
