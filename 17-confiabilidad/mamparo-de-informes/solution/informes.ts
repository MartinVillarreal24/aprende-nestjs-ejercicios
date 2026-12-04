import { Controller, Get, Injectable } from '@nestjs/common';
import { Bulkhead } from '@nestjs/resilience';

@Injectable()
export class InformesService {
  async generar() {
    await new Promise((resolver) => setTimeout(resolver, 150));
    return { informe: 'listo' };
  }
}

@Controller('informes')
export class InformesController {
  constructor(private readonly informes: InformesService) {}

  @Get('pesado')
  @Bulkhead({ name: 'informes', maxConcurrent: 2 })
  pesado() {
    return this.informes.generar();
  }
}
