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
    // In the real application this adds a job to the queue; it does not matter here.
  }
}

@Injectable()
export class ResumenProgramador {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly correos: CorreosService,
  ) {}

  @Cron('0 0 8 * * *', { name: 'resumen-diario', timeZone: 'UTC' })
  async encolarResumenes(): Promise<number> {
    const dia = new Date().toISOString().slice(0, 10);
    const todos = this.usuarios.todos();
    for (const usuario of todos) {
      await this.correos.encolarResumen(usuario, dia);
    }
    return todos.length;
  }
}
