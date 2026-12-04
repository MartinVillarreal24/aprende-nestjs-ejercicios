import { Controller, Get, Module } from '@nestjs/common';

@Controller('informes')
export class InformesController {
  @Get()
  listar() {
    return ['Ventas'];
  }
}

@Module({ controllers: [InformesController] })
export class AppModule {}
