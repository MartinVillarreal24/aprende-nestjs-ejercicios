import { Controller, Get, Injectable, NotFoundException } from '@nestjs/common';
import { Fallback } from '@nestjs/resilience';

@Injectable()
export class TarifasService {
  async calcular(): Promise<never> {
    throw new Error('el servicio de tarifas no responde');
  }

  async buscarPais(): Promise<never> {
    throw new NotFoundException('no enviamos a ese país');
  }
}

@Controller('tarifas')
export class TarifasController {
  constructor(private readonly tarifas: TarifasService) {}

  @Get('envio')
  @Fallback('tarifaPlana')
  envio() {
    return this.tarifas.calcular();
  }

  tarifaPlana() {
    return { precio: 20, aproximado: true };
  }

  @Get('pais')
  pais() {
    return this.tarifas.buscarPais();
  }
}
