import { Inject, Injectable } from '@nestjs/common';

export const TELEMETRIA = Symbol('TELEMETRIA');

// A minimal model of the three signals, with no libraries: in the following
// lessons you will use the real ones (OpenTelemetry and @nestjs/observe).
export interface Telemetria {
  // Log: a sentence about something that happened.
  registrar(nivel: 'info' | 'error', mensaje: string, atributos?: Record<string, unknown>): void;
  // Metric: a number that accumulates.
  contar(nombre: string, atributos?: Record<string, string>): void;
  // Trace: a span with a name and a duration.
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
