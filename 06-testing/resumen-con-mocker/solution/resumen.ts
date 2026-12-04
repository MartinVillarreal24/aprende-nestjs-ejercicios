// Unchanged: this file is copied here only so the solution compiles.
import { Injectable } from '@nestjs/common';

@Injectable()
export class VentasRepository {
  total(mes: string): number {
    throw new Error(`La base de datos no está disponible en pruebas (${mes})`);
  }
}

@Injectable()
export class RelojService {
  mesActual(): string {
    return new Date().toISOString().slice(0, 7);
  }
}

@Injectable()
export class ResumenService {
  constructor(
    private readonly ventas: VentasRepository,
    private readonly reloj: RelojService,
  ) {}

  texto(): string {
    const mes = this.reloj.mesActual();
    return `Ventas de ${mes}: ${this.ventas.total(mes)} €`;
  }
}
