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

  @Get('viva')
  @HealthCheck()
  viva() {
    return this.salud.check([]);
  }

  @Get('lista')
  @HealthCheck()
  lista() {
    return this.salud.check([
      () => this.memoria.checkHeap('heap', limites.heapBytes),
      () => this.disco.checkStorage('disco', { path: process.cwd(), thresholdPercent: limites.discoUsoMaximo }),
    ]);
  }
}
