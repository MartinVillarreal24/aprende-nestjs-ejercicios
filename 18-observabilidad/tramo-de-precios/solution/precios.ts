import { Injectable } from '@nestjs/common';
import { SpanStatusCode, trace } from '@opentelemetry/api';

const tracer = trace.getTracer('tienda');

export interface Carrito {
  articulos: { nombre: string; precio: number }[];
}

@Injectable()
export class PreciosService {
  async cotizar(carrito: Carrito): Promise<number> {
    return tracer.startActiveSpan('PreciosService.cotizar', async (span) => {
      try {
        span.setAttribute('carrito.articulos', carrito.articulos.length);
        return await this.calcular(carrito);
      } catch (error) {
        span.recordException(error as Error);
        span.setStatus({ code: SpanStatusCode.ERROR });
        throw error;
      } finally {
        span.end();
      }
    });
  }

  private async calcular(carrito: Carrito): Promise<number> {
    if (carrito.articulos.some((articulo) => articulo.precio < 0)) {
      throw new Error('Precio negativo');
    }
    return carrito.articulos.reduce((suma, articulo) => suma + articulo.precio, 0);
  }
}
