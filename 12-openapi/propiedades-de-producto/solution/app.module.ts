import { Body, Controller, Module, Post } from '@nestjs/common';
import { CrearProductoDto } from './producto.dto.js';

@Controller('productos')
export class ProductosController {
  @Post()
  crear(@Body() dto: CrearProductoDto) {
    return dto;
  }
}

@Module({ controllers: [ProductosController] })
export class AppModule {}
