import { Body, Controller, Get, Module, Patch } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { ActualizarProductoDto, ProductoPublicoDto, ResumenProductoDto } from './producto.dto.js';

@Controller('productos')
export class ProductosController {
  @Patch()
  actualizar(@Body() dto: ActualizarProductoDto) {
    return dto;
  }

  @Get('resumen')
  @ApiOkResponse({ type: ResumenProductoDto })
  resumen(): ResumenProductoDto {
    return { nombre: 'Silla', precio: 40 };
  }

  @Get('publico')
  @ApiOkResponse({ type: ProductoPublicoDto })
  publico(): ProductoPublicoDto {
    return { nombre: 'Silla', precio: 40 };
  }
}

@Module({ controllers: [ProductosController] })
export class AppModule {}
