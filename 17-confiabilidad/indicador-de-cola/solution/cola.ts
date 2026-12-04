import { Controller, Get, Injectable } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorService } from '@nestjs/terminus';

@Injectable()
export class ColaService {
  pendientes = 0;
}

@Injectable()
export class ColaIndicador {
  constructor(private readonly indicadores: HealthIndicatorService) {}

  async comprobar(clave: string, pendientes: number) {
    const indicador = this.indicadores.check(clave);
    if (pendientes > 1000) return indicador.down({ pendientes });
    if (pendientes > 100) return indicador.degraded({ pendientes });
    return indicador.up({ pendientes });
  }
}

@Controller('salud')
export class SaludController {
  constructor(
    private readonly salud: HealthCheckService,
    private readonly cola: ColaService,
    private readonly indicador: ColaIndicador,
  ) {}

  @Get('cola')
  @HealthCheck()
  comprobar() {
    return this.salud.check([() => this.indicador.comprobar('cola', this.cola.pendientes)]);
  }
}
