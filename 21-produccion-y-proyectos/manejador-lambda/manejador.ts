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

// Exercise: this is what a serverless platform (AWS Lambda) calls on every request.
// Today it boots the whole application each time. Boot it once per container instead:
// the first call starts it and every later call (even two at the same time) reuses it.
export function crearManejador() {
  return async (evento: Evento): Promise<Respuesta> => {
    const contexto: INestApplicationContext = await NestFactory.createApplicationContext(AppModule, { logger: false });
    const saludo = contexto.get(SaludoService).saludar(evento.nombre);
    return { statusCode: 200, body: JSON.stringify(saludo) };
  };
}
