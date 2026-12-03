import { Controller, DefaultValuePipe, Get, Module, ParseBoolPipe, ParseIntPipe, Query } from '@nestjs/common';

@Controller('busqueda')
class BusquedaController {
  @Get()
  buscar(
    @Query('pagina', new DefaultValuePipe(1), ParseIntPipe) pagina: number,
    @Query('activos', new DefaultValuePipe(false), ParseBoolPipe) activos: boolean,
  ) {
    return { pagina, activos };
  }
}

@Module({ controllers: [BusquedaController] })
export class AppModule {}
