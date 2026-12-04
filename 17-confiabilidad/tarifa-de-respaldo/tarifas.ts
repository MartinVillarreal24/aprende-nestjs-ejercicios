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

  // TODO: si el servicio de tarifas falla, responde con una tarifa plana:
  // { precio: 20, aproximado: true }. Escribe el método de respaldo y engánchalo.
  @Get('envio')
  envio() {
    return this.tarifas.calcular();
  }

  @Get('pais')
  pais() {
    return this.tarifas.buscarPais();
  }
}
