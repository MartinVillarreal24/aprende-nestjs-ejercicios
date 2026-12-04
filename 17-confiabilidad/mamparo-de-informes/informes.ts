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

  // TODO: un informe pesado no debe acaparar el servidor.
  // Deja que se generen como mucho 2 a la vez (sin cola de espera); el resto se rechaza.
  @Get('pesado')
  pesado() {
    return this.informes.generar();
  }
}
