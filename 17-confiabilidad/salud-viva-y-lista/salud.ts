import { Controller, Get } from '@nestjs/common';
import {
  DiskHealthIndicator,
  HealthCheck,
  HealthCheckService,
  MemoryHealthIndicator,
} from '@nestjs/terminus';

// Limits of the readiness check. The spec lowers them to force a failure.
export const limites = { heapBytes: 512 * 1024 * 1024, discoUsoMaximo: 0.99 };

@Controller('salud')
export class SaludController {
  constructor(
    private readonly salud: HealthCheckService,
    private readonly memoria: MemoryHealthIndicator,
    private readonly disco: DiskHealthIndicator,
  ) {}

  // TODO: ahora hay una sola ruta que mira todo. Sepárala en dos:
  //  - GET /salud/viva: ¿el proceso responde? No comprueba ninguna dependencia (check([])).
  //  - GET /salud/lista: ¿puede atender tráfico? Comprueba la memoria ('heap') y el disco ('disco').
  @Get()
  @HealthCheck()
  comprobar() {
    return this.salud.check([
      () => this.memoria.checkHeap('heap', limites.heapBytes),
      () => this.disco.checkStorage('disco', { path: process.cwd(), thresholdPercent: limites.discoUsoMaximo }),
    ]);
  }
}
