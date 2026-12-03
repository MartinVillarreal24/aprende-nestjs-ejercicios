// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Injectable } from '@nestjs/common';

@Injectable()
export class LimitadorService {
  private readonly ventanas = new Map<string, { inicio: number; usos: number }>();

  constructor(
    private readonly maximo = 3,
    private readonly ventanaMs = 60_000,
  ) {}

  permitir(clave: string): boolean {
    const ahora = Date.now();
    const ventana = this.ventanas.get(clave);
    if (!ventana || ahora - ventana.inicio >= this.ventanaMs) {
      this.ventanas.set(clave, { inicio: ahora, usos: 1 });
      return true;
    }
    if (ventana.usos >= this.maximo) {
      return false;
    }
    ventana.usos += 1;
    return true;
  }
}
