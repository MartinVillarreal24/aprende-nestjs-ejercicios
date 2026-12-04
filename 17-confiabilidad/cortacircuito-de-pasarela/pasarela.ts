import { Controller, Get, Injectable } from '@nestjs/common';
import { CircuitBreaker } from '@nestjs/resilience';

@Injectable()
export class PasarelaService {
  llamadas = 0;

  // The payment gateway is down: every call fails.
  async consultarEstado(): Promise<never> {
    this.llamadas++;
    throw new Error('la pasarela no responde');
  }
}

@Controller('pasarela')
export class PasarelaController {
  constructor(private readonly pasarela: PasarelaService) {}

  // TODO: protege esta ruta con un cortacircuitos llamado 'pasarela' que se abra
  // cuando, tras al menos 3 llamadas, fallen la mitad o más.
  @Get('estado')
  estado() {
    return this.pasarela.consultarEstado();
  }
}
