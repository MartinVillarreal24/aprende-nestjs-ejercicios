import { Controller, Get, Module, Query } from '@nestjs/common';

@Controller('busqueda')
class BusquedaController {
  // Exercise: `pagina` is a number (default 1) and `activos` a boolean (default false)
  @Get()
  buscar(@Query('pagina') pagina: number, @Query('activos') activos: boolean) {
    return { pagina, activos };
  }
}

@Module({ controllers: [BusquedaController] })
export class AppModule {}
