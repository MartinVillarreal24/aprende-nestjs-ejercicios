// Sin cambios: este archivo se copia aquí solo para que la solución compile.
import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';

export interface ResultadoCobro {
  ok: boolean;
  id: string;
}

@Injectable()
export class PasarelaService {
  async cobrar(cliente: string, centimos: number): Promise<ResultadoCobro> {
    throw new Error(`La pasarela real no está disponible en pruebas (${cliente}, ${centimos})`);
  }
}

@Injectable()
export class CobrosService {
  constructor(private readonly pasarela: PasarelaService) {}

  async cobrar(cliente: string, euros: number): Promise<string> {
    if (euros <= 0) {
      throw new BadRequestException('El importe debe ser mayor que 0');
    }
    const resultado = await this.pasarela.cobrar(cliente, Math.round(euros * 100));
    if (!resultado.ok) {
      throw new ConflictException('El cobro fue rechazado');
    }
    return resultado.id;
  }
}
