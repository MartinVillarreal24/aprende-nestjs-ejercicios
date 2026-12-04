import { Controller, Get, Module } from '@nestjs/common';

@Controller('productos')
export class ProductosController {
  @Get()
  listar() {
    return ['Lámpara', 'Silla'];
  }
}

@Module({ controllers: [ProductosController] })
export class AppModule {}
