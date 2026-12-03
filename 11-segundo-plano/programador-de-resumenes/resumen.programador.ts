import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
}

@Injectable()
export class UsuariosService {
  todos(): Usuario[] {
    return [];
  }
}

@Injectable()
export class CorreosService {
  async encolarResumen(usuario: Usuario, dia: string): Promise<void> {
    // En la aplicación real añade un trabajo a la cola; aquí no importa.
  }
}

@Injectable()
export class ResumenProgramador {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly correos: CorreosService,
  ) {}

  // TODO:
  //  - Programa este método todos los días a las 08:00 UTC: patrón cron de
  //    seis campos, con name 'resumen-diario' y timeZone 'UTC'.
  //  - Por cada usuario llama a this.correos.encolarResumen(usuario, dia),
  //    donde `dia` es la fecha de hoy en formato AAAA-MM-DD (UTC).
  //  - Devuelve cuántos resúmenes encoló.
  async encolarResumenes(): Promise<number> {
    return 0;
  }
}
