import { Injectable } from '@nestjs/common';
import { Cron, Interval, Timeout } from '@nestjs/schedule';

@Injectable()
export class MantenimientoService {
  llamadas = { arranque: 0, limpieza: 0, informe: 0 };

  @Timeout('arranque', 500)
  precalentar() {
    this.llamadas.arranque++;
  }

  @Interval('limpieza', 1000)
  limpiarSesiones() {
    this.llamadas.limpieza++;
  }

  @Cron('0 0 * * * *', { name: 'informe' })
  generarInforme() {
    this.llamadas.informe++;
  }
}
