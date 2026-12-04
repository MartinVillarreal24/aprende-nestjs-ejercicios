import { Injectable } from '@nestjs/common';
import { OutboxTransport, type OutboxMessage } from '@nestjs/outbox';

// A transport that "sends" to the analytics service by remembering what it received.
@Injectable()
export class TransporteAnalitica extends OutboxTransport {
  enviados: OutboxMessage[] = [];

  publish(mensaje: OutboxMessage) {
    this.enviados.push(mensaje);
  }
}

// TODO: elige el destino de cada aviso. Los de tema 'analitica.<algo>' van a 'analitica';
// todos los demás se quedan en 'local' (los oyentes de esta misma aplicación).
export function elegirDestino(mensaje: OutboxMessage): string {
  return 'local';
}
