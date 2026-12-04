import { Injectable } from '@nestjs/common';
import { OnOneInstance } from '@nestjs/locks';

@Injectable()
export class InformeService {
  ejecuciones = 0;

  // In production a scheduler (@Cron) calls this method on every instance of the application.
  // TODO: haz que, de todas las instancias, solo una ejecute el informe: la que tenga el
  // arrendamiento de la clave 'informe-diario'. Las demás deben saltarse la ejecución.
  generar() {
    this.ejecuciones++;
  }
}
