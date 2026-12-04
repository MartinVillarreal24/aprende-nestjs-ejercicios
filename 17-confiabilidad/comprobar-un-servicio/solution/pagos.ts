import { Controller, Get } from '@nestjs/common';
import { FetchHealthIndicator, HealthCheck, HealthCheckService } from '@nestjs/terminus';

// URL of the payments service health endpoint. The spec points it at a local server.
export const servicios = { pagos: 'http://127.0.0.1:0/salud' };

@Controller('salud')
export class SaludController {
  constructor(
    private readonly salud: HealthCheckService,
    private readonly http: FetchHealthIndicator,
  ) {}

  // The payments service answers 200 even when it is degraded, and says so in its JSON body:
  // { "status": "ok" } or { "status": "caido" }.
  @Get('pagos')
  @HealthCheck()
  pagos() {
    return this.salud.check([
      () =>
        this.http.pingCheck('pagos', servicios.pagos, {
          verify: async (respuesta) =>
            respuesta.ok && ((await respuesta.json()) as { status: string }).status === 'ok',
        }),
    ]);
  }
}
