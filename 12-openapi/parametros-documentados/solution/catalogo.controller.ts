import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiParam, ApiQuery } from '@nestjs/swagger';

export enum Categoria {
  Hogar = 'hogar',
  Oficina = 'oficina',
}

@Controller('catalogo')
export class CatalogoController {
  @Get()
  @ApiQuery({ name: 'categoria', enum: Categoria, required: false })
  @ApiQuery({ name: 'pagina', type: Number, required: false })
  buscar(@Query('categoria') categoria?: Categoria, @Query('pagina') pagina?: number) {
    return { categoria, pagina };
  }

  @Get(':sku')
  @ApiParam({ name: 'sku', description: 'Código del producto' })
  uno(@Param('sku') sku: string) {
    return { sku };
  }
}
