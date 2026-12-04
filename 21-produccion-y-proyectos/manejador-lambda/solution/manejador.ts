import { Injectable, Module, type INestApplicationContext } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

// Counts how many times Nest built the service: a bootstrap builds it once.
export const construcciones = { total: 0 };

@Injectable()
export class SaludoService {
  constructor() {
    construcciones.total++;
  }

  saludar(nombre: string) {
    return { mensaje: `Hola, ${nombre}` };
  }
}

@Module({ providers: [SaludoService] })
export class AppModule {}

export interface Evento {
  nombre: string;
}

export interface Respuesta {
  statusCode: number;
  body: string;
}

export function crearManejador() {
  // Keep the promise, not the finished app: two calls arriving together share one boot.
  let arranque: Promise<INestApplicationContext> | undefined;

  return async (evento: Evento): Promise<Respuesta> => {
    arranque ??= NestFactory.createApplicationContext(AppModule, { logger: false });
    const contexto = await arranque;
    const saludo = contexto.get(SaludoService).saludar(evento.nombre);
    return { statusCode: 200, body: JSON.stringify(saludo) };
  };
}
