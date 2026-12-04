import { Injectable } from '@nestjs/common';
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('tienda');

export interface Carrito {
  articulos: { nombre: string; precio: number }[];
}

@Injectable()
export class PreciosService {
  async cotizar(carrito: Carrito): Promise<number> {
    // TODO: haz que cotizar() cree el tramo 'PreciosService.cotizar' con tracer.startActiveSpan:
    //  - atributo 'carrito.articulos' con el número de artículos;
    //  - si calcular() lanza: recordException, estado ERROR y vuelve a lanzar;
    //  - el tramo debe terminar siempre (end), salga bien o mal.
    return this.calcular(carrito);
  }

  private async calcular(carrito: Carrito): Promise<number> {
    if (carrito.articulos.some((articulo) => articulo.precio < 0)) {
      throw new Error('Precio negativo');
    }
    return carrito.articulos.reduce((suma, articulo) => suma + articulo.precio, 0);
  }
}
