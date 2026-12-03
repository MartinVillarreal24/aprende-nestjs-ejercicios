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

// No HTTP server: just the container and our services.
export async function ejecutar(): Promise<string> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });
  const resultado = app.get(SaludoService).saludar('terminal');
  await app.close();
  return resultado;
}
