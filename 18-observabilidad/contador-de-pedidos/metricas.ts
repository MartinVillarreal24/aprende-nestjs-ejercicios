import { Injectable } from '@nestjs/common';
import { metrics } from '@opentelemetry/api';

@Injectable()
export class PedidosMetricas {
  private readonly meter = metrics.getMeter('tienda');

  // TODO: crea con el medidor (this.meter) estos dos instrumentos:
  //  - un contador 'pedidos.creados' (unidad '{pedido}');
  //  - un histograma 'pedidos.duracion' (unidad 'ms').
  // Y en registrar(): suma 1 al contador y anota la duración en el histograma,
  // los dos con el atributo { canal }. El id del pedido NO va como atributo:
  // cada valor distinto crearía una serie nueva.
  registrar(pedidoId: string, canal: 'web' | 'app', milisegundos: number): void {
    void pedidoId;
    void canal;
    void milisegundos;
  }
}
