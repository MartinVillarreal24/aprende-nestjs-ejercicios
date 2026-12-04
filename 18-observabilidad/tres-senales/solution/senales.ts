import { Inject, Injectable } from '@nestjs/common';

export const TELEMETRIA = Symbol('TELEMETRIA');

// Un modelo mínimo de las tres señales, sin librerías: en las lecciones
// siguientes usarás las reales (OpenTelemetry y @nestjs/observe).
export interface Telemetria {
  // Registro: una frase sobre algo que ocurrió.
  registrar(nivel: 'info' | 'error', mensaje: string, atributos?: Record<string, unknown>): void;
  // Métrica: un número que se acumula.
  contar(nombre: string, atributos?: Record<string, string>): void;
  // Traza: un tramo con nombre y duración.
  tramo<T>(nombre: string, trabajo: () => Promise<T>): Promise<T>;
}

@Injectable()
export class PedidosService {
  constructor(@Inject(TELEMETRIA) private readonly telemetria: Telemetria) {}

  async cobrar(pedidoId: number, importe: number): Promise<string> {
    return this.telemetria.tramo('pedidos.cobrar', async () => {
      if (importe <= 0) {
        this.telemetria.registrar('error', 'Cobro rechazado', { pedidoId });
        this.telemetria.contar('pedidos.rechazados');
        throw new Error('El importe debe ser positivo');
      }
      this.telemetria.registrar('info', 'Pedido cobrado', { pedidoId, importe });
      this.telemetria.contar('pedidos.cobrados');
      return `recibo-${pedidoId}`;
    });
  }
}
