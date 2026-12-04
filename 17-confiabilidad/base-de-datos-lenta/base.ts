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

  // TODO: una base de datos que tarda más de 100 ms está "degraded" (responde, pero lenta);
  // si tarda más de 300 ms, "down". Usa los modificadores de la comprobación.
  comprobar(clave: string) {
    return this.indicadores.check(clave).attempt(() => this.bd.ping());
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
