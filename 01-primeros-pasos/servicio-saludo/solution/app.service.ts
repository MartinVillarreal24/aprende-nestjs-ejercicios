import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  // Exercise: return the greeting ¡Hola, <nombre>! for the given name
  saludar(nombre: string): string {
    return `¡Hola, ${nombre}!`;
  }
}
