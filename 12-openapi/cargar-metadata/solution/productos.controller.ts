import { Body, Controller, Get, Post } from '@nestjs/common';
import { CrearProductoDto } from './producto.dto.js';

@Controller('productos')
export class ProductosController {
  @Post()
  crear(@Body() dto: CrearProductoDto): CrearProductoDto {
    return dto;
  }

  @Get()
  listar(): CrearProductoDto[] {
    return [];
  }
}
