import { Injectable } from '@nestjs/common';
import { NonRetryableMessageError, OnOutboxMessage } from '@nestjs/outbox';

@Injectable()
export class BienvenidaOyente {
  intentos = 0;
  enviados: string[] = [];

  @OnOutboxMessage('usuario.registrado', { consumer: 'bienvenida' })
  enviar(carga: { email?: string }) {
    this.intentos++;
    if (!carga.email) {
      throw new NonRetryableMessageError('el mensaje no trae email');
    }
    this.enviados.push(carga.email);
  }
}
