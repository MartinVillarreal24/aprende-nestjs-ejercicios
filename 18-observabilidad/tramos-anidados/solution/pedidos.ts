import { Injectable } from '@nestjs/common';
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('tienda');

@Injectable()
export class PedidosService {
  async procesar(pedidoId: string): Promise<string> {
    return tracer.startActiveSpan('pedidos.procesar', { attributes: { 'pedido.id': pedidoId } }, async (raiz) => {
      try {
        await this.reservar();
        await this.cobrar();
        return 'ok';
      } finally {
        raiz.end();
      }
    });
  }

  private async reservar() {
    return tracer.startActiveSpan('inventario.reservar', async (tramo) => {
      await new Promise((resolver) => setTimeout(resolver, 1));
      tramo.end();
    });
  }

  private async cobrar() {
    return tracer.startActiveSpan('pagos.cobrar', async (tramo) => {
      await new Promise((resolver) => setTimeout(resolver, 1));
      tramo.end();
    });
  }
}
