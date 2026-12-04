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
    // TODO: envuelve el cobro en el tramo 'pedidos.cobrar'.
    // TODO: si el importe no es positivo, registra un 'error' (con el pedidoId),
    //       cuenta 'pedidos.rechazados' y lanza un Error.
    // TODO: si se cobra, registra un 'info' (con pedidoId e importe) y cuenta 'pedidos.cobrados'.
    return `recibo-${pedidoId}`;
  }
}
