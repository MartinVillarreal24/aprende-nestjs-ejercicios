import { Controller, Get } from '@nestjs/common';

@Controller()
export class RutasController {
  @Get('productos')
  productos() {
    return [];
  }

  @Get('pedidos')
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
