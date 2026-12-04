import { Controller, Get, Injectable } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorService } from '@nestjs/terminus';

// A fake database whose answer time the spec controls.
@Injectable()
export class BaseDeDatos {
  latenciaMs = 10;

  async ping() {
    await new Promise((resolver) => setTimeout(resolver, this.latenciaMs));
  }
}

@Injectable()
export class BaseDeDatosIndicador {
  constructor(
    private readonly indicadores: HealthIndicatorService,
    private readonly bd: BaseDeDatos,
  ) {}

  comprobar(clave: string) {
    return this.indicadores
      .check(clave)
      .attempt(() => this.bd.ping())
      .degradedAfter('100ms')
      .withTimeout('300ms');
  }
}

@Controller('salud')
export class SaludController {
  constructor(
    private readonly salud: HealthCheckService,
    private readonly indicador: BaseDeDatosIndicador,
  ) {}

  @Get('bd')
  @HealthCheck()
  comprobar() {
    return this.salud.check([() => this.indicador.comprobar('bd')]);
  }
}
