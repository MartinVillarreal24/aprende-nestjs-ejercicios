import { Injectable } from '@nestjs/common';
import { metrics } from '@opentelemetry/api';

@Injectable()
export class PedidosMetricas {
  private readonly meter = metrics.getMeter('tienda');
  private readonly creados = this.meter.createCounter('pedidos.creados', { unit: '{pedido}' });
  private readonly duracion = this.meter.createHistogram('pedidos.duracion', { unit: 'ms' });

  registrar(pedidoId: string, canal: 'web' | 'app', milisegundos: number): void {
    void pedidoId;
    this.creados.add(1, { canal });
    this.duracion.record(milisegundos, { canal });
  }
}
