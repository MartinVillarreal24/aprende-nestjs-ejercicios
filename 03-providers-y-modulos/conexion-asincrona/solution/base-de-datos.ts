import { Inject, Injectable, Module } from '@nestjs/common';
import { setTimeout as esperar } from 'node:timers/promises';

export const CONEXION = 'CONEXION';

// Simulates a database connection: opening it takes a moment.
export class Conexion {
  private abierta = false;

  async abrir(): Promise<void> {
    await esperar(20);
    this.abierta = true;
  }

  consultar(sql: string): string {
    if (!this.abierta) {
      throw new Error('La conexión aún no está abierta');
    }
    return `resultado de ${sql}`;
  }
}

@Injectable()
export class RepositorioService {
  constructor(@Inject(CONEXION) private readonly conexion: Conexion) {}

  contar(): string {
    return this.conexion.consultar('SELECT COUNT(*)');
  }
}

// Exercise: the factory hands out the connection before it is open.
// Make it async and wait for abrir() so that Nest waits too.
@Module({
  providers: [
    RepositorioService,
    {
      provide: CONEXION,
      useFactory: async () => {
        const conexion = new Conexion();
        await conexion.abrir();
        return conexion;
      },
    },
  ],
})
export class BaseDeDatosModule {}
