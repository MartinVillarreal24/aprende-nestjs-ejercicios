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

  @Get('estado')
  @CircuitBreaker({ name: 'pasarela', minimumCalls: 3, failureRateThreshold: 50, openDuration: '30s' })
  estado() {
    return this.pasarela.consultarEstado();
  }
}
