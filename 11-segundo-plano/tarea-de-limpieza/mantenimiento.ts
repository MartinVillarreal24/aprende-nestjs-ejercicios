import { Injectable } from '@nestjs/common';
import { Cron, Interval, Timeout } from '@nestjs/schedule';

@Injectable()
export class MantenimientoService {
  llamadas = { arranque: 0, limpieza: 0, informe: 0 };

  // TODO: ejecútalo UNA vez, 500 ms después de arrancar. Nómbralo 'arranque'.
  precalentar() {
    this.llamadas.arranque++;
  }

  // TODO: ejecútalo cada segundo (1000 ms). Nómbralo 'limpieza'.
  limpiarSesiones() {
    this.llamadas.limpieza++;
  }

  // TODO: ejecútalo al comienzo de cada hora (segundo 0, minuto 0). Nómbralo 'informe'.
  generarInforme() {
    this.llamadas.informe++;
  }
}
