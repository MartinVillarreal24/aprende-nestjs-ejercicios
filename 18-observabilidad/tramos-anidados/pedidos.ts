import { Injectable } from '@nestjs/common';
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('tienda');

@Injectable()
export class PedidosService {
  async procesar(pedidoId: string): Promise<string> {
    // Ahora los tres tramos nacen sueltos: ninguno cuelga de otro.
    // TODO: haz que 'pedidos.procesar' sea el tramo activo mientras duran
    //       'inventario.reservar' y 'pagos.cobrar', para que cuelguen de él.
    const raiz = tracer.startSpan('pedidos.procesar', { attributes: { 'pedido.id': pedidoId } });
    await this.reservar();
    await this.cobrar();
    raiz.end();
    return 'ok';
  }

  private async reservar() {
    const tramo = tracer.startSpan('inventario.reservar');
    await new Promise((resolver) => setTimeout(resolver, 1));
    tramo.end();
  }

  private async cobrar() {
    const tramo = tracer.startSpan('pagos.cobrar');
    await new Promise((resolver) => setTimeout(resolver, 1));
    tramo.end();
  }
}
