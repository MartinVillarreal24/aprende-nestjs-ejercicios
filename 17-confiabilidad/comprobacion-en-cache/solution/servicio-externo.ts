import { Controller, Get, Injectable } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorService } from '@nestjs/terminus';

// A paid external service: every check costs money, so we avoid repeating it.
@Injectable()
export class ServicioExterno {
  llamadas = 0;

  async ping() {
    this.llamadas++;
  }
}

@Injectable()
export class ExternoIndicador {
  constructor(
    private readonly indicadores: HealthIndicatorService,
    private readonly servicio: ServicioExterno,
  ) {}

  comprobar(clave: string) {
    return this.indicadores
      .check(clave)
      .attempt(() => this.servicio.ping())
      .cacheFor('300ms');
  }
}

@Controller('salud')
export class SaludController {
  constructor(
    private readonly salud: HealthCheckService,
    private readonly indicador: ExternoIndicador,
  ) {}

  @Get('externo')
  @HealthCheck()
  comprobar() {
    return this.salud.check([() => this.indicador.comprobar('externo')]);
  }
}
