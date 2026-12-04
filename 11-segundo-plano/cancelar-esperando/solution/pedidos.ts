import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class AlmacenOyente {
  liberados = new Set<number>();

  @OnEvent('pedido.cancelado')
  async liberarStock(evento: { pedidoId: number }) {
    // Simulates a slow operation (for example, talking to another system).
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

  // Returns { id, stockLiberado } where stockLiberado is true only
  // once the 'pedido.cancelado' listeners have finished.
  async cancelar(id: number) {
    await this.eventos.emitAsync('pedido.cancelado', { pedidoId: id });
    return { id, stockLiberado: this.almacen.liberados.has(id) };
  }
}
