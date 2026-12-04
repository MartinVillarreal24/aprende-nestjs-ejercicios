import { Injectable } from '@nestjs/common';
import { NonRetryableMessageError, OnOutboxMessage, OutboxDeadLetters } from '@nestjs/outbox';

@Injectable()
export class FacturaOyente {
  proveedorCaido = true;
  emitidas: number[] = [];

  @OnOutboxMessage('factura.emitir', { consumer: 'facturas' })
  emitir(carga: { pedido: number }) {
    if (this.proveedorCaido) throw new NonRetryableMessageError('el proveedor de facturas rechazó el mensaje');
    this.emitidas.push(carga.pedido);
  }

  // This one always fails for good: its dead letters must survive a resend of 'factura.emitir'.
  @OnOutboxMessage('factura.anular', { consumer: 'anulaciones' })
  anular() {
    throw new NonRetryableMessageError('las anulaciones están desactivadas');
  }
}

@Injectable()
export class OperacionesService {
  constructor(private readonly fallidos: OutboxDeadLetters) {}

  // TODO: vuelve a poner en la bandeja los mensajes fallidos de ESE tema, y solo de ese.
  // Devuelve cuántos has reencolado.
  async reenviar(tema: string): Promise<number> {
    return 0;
  }
}
