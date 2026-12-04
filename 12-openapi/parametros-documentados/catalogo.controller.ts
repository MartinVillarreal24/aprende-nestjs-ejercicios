import { Controller, Get, Param, Query } from '@nestjs/common';

export enum Categoria {
  Hogar = 'hogar',
  Oficina = 'oficina',
}

@Controller('catalogo')
export class CatalogoController {
  @Get()
  buscar(@Query('categoria') categoria?: Categoria, @Query('pagina') pagina?: number) {
    return { categoria, pagina };
  }

  @Get(':sku')
  uno(@Param('sku') sku: string) {
    return { sku };
  }
}
