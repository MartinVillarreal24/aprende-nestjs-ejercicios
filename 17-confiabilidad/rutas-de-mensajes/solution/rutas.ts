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

export function elegirDestino(mensaje: OutboxMessage): string {
  return mensaje.topic.startsWith('analitica.') ? 'analitica' : 'local';
}
