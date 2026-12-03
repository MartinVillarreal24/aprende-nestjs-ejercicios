import { Injectable, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

@Injectable()
export class SaludoService {
  saludar(nombre: string): string {
    return `Hola, ${nombre}`;
  }
}

@Module({
  providers: [SaludoService],
})
export class AppModule {}

// Exercise: build the application WITHOUT an HTTP server, ask the container for
// SaludoService, greet "terminal" and close the application.
export async function ejecutar(): Promise<string> {
  throw new Error('Todavía no está implementado');
}
