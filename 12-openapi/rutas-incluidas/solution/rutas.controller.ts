import { Controller, Get } from '@nestjs/common';
import { ApiIncludeEndpoint } from '@nestjs/swagger';

@Controller()
export class RutasController {
  @Get('productos')
  @ApiIncludeEndpoint()
  productos() {
    return [];
  }

  @Get('pedidos')
  @ApiIncludeEndpoint()
  pedidos() {
    return [];
  }

  @Get('salud')
  salud() {
    return 'ok';
  }
}

@Controller('interno')
export class InternoController {
  @Get('metricas')
  metricas() {
    return {};
  }
}
