import { Injectable } from '@nestjs/common';
import { TracerService } from '@nestjs/observe';

@Injectable()
export class RecalculoService {
  constructor(private readonly tracer: TracerService) {}

  async recalcular(pedidoId: string, precios: number[]): Promise<number> {
    // TODO: haz el cálculo dentro de un tramo manual llamado 'pedidos.recalcular'
    //       y añádele las etiquetas { pedidoId } con addTags.
    // TODO: cuenta cada recálculo en el contador 'pedidos.recalculados'.
    return precios.reduce((suma, precio) => suma + precio, 0);
  }
}
