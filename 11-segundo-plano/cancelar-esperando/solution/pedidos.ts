import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class AlmacenOyente {
  liberados = new Set<number>();

  @OnEvent('pedido.cancelado')
  async liberarStock(evento: { pedidoId: number }) {
    // Simula una operación lenta (por ejemplo, hablar con otro sistema).
    await new Promise((resolver) => setTimeout(resolver, 20));
    this.liberados.add(evento.pedidoId);
  }
}

@Injectable()
export class PedidosService {
  constructor(
    private readonly eventos: EventEmitter2,
    private readonly almacen: AlmacenOyente,
  ) {}

  // Debe devolver { id, stockLiberado } donde stockLiberado es true solo
  // cuando los oyentes de 'pedido.cancelado' ya han terminado.
  async cancelar(id: number) {
    await this.eventos.emitAsync('pedido.cancelado', { pedidoId: id });
    return { id, stockLiberado: this.almacen.liberados.has(id) };
  }
}
