import { Injectable, Module, type OnApplicationShutdown } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

@Injectable()
export class TareasService implements OnApplicationShutdown {
  static cierres = 0;

  private readonly tareas = [
    { titulo: 'Aprender Nest', hecha: true },
    { titulo: 'Escribir un script', hecha: false },
  ];

  resumen(): string {
    const pendientes = this.tareas.filter((tarea) => !tarea.hecha).length;
    return `${pendientes} de ${this.tareas.length} tareas pendientes`;
  }

  onApplicationShutdown(): void {
    TareasService.cierres++;
  }
}

@Module({ providers: [TareasService] })
export class AppModule {}

// Exercise: build the report without starting an HTTP server. Create a
// standalone context from AppModule, ask it for TareasService, return its
// summary and make sure the context is closed even if something fails.
export async function generarInforme(): Promise<string> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });
  try {
    return app.get(TareasService).resumen();
  } finally {
    await app.close();
  }
}
