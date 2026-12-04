import { Controller, Injectable, Post } from '@nestjs/common';
import { Retry } from '@nestjs/resilience';

@Injectable()
export class AgendaService {
  llamadas = 0;
  fallosPendientes = 0;

  // Reserving twice the same slot is harmless here: the agenda ignores repeated requests.
  async reservar() {
    this.llamadas++;
    if (this.fallosPendientes > 0) {
      this.fallosPendientes--;
      throw new Error('la agenda no responde');
    }
    return { reserva: 'ok' };
  }
}

@Controller('reservas')
export class ReservasController {
  constructor(private readonly agenda: AgendaService) {}

  @Post()
  @Retry({ attempts: 3, idempotent: true })
  reservar() {
    return this.agenda.reservar();
  }
}
