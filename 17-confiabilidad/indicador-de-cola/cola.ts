import { Controller, Get, Injectable } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorService } from '@nestjs/terminus';

@Injectable()
export class ColaService {
  pendientes = 0;
}

@Injectable()
export class ColaIndicador {
  constructor(private readonly indicadores: HealthIndicatorService) {}

  // TODO: según los trabajos pendientes de la cola:
  //  - más de 1000: la cola está "down" (no puede atender tráfico)
  //  - más de 100: está "degraded" (funciona, pero con retraso)
  //  - en otro caso: "up"
  // En los tres casos añade el dato { pendientes } al resultado.
  async comprobar(clave: string, pendientes: number) {
    return this.indicadores.check(clave).up();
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
