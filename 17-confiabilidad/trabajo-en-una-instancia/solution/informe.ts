import { Injectable } from '@nestjs/common';
import { OnOneInstance } from '@nestjs/locks';

@Injectable()
export class InformeService {
  ejecuciones = 0;

  // In production a scheduler (@Cron) calls this method on every instance of the application.
  @OnOneInstance({ key: 'informe-diario' })
  generar() {
    this.ejecuciones++;
  }
}
