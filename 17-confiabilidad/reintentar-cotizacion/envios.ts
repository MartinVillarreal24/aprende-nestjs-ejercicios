import { Controller, Get, Injectable, NotFoundException } from '@nestjs/common';
import { Retry } from '@nestjs/resilience';

@Injectable()
export class TransportistaService {
  llamadas = 0;
  fallosPendientes = 0;

  async cotizar() {
    this.llamadas++;
    if (this.fallosPendientes > 0) {
      this.fallosPendientes--;
      throw new Error('el transportista no responde');
    }
    return { precio: 12 };
  }

  async destinoDesconocido(): Promise<never> {
    this.llamadas++;
    throw new NotFoundException('no hay ruta a ese destino');
  }
}

@Controller('envios')
export class EnviosController {
  constructor(private readonly transportista: TransportistaService) {}

  // TODO: si el transportista falla, vuelve a intentarlo. Como máximo 4 intentos en total.
  @Get('cotizar')
  cotizar() {
    return this.transportista.cotizar();
  }

  @Get('destino-desconocido')
  destinoDesconocido() {
    return this.transportista.destinoDesconocido();
  }
}
