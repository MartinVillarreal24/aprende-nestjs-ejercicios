import { Injectable } from '@nestjs/common';
import { TracerService } from '@nestjs/observe';

@Injectable()
export class RecalculoService {
  constructor(private readonly tracer: TracerService) {}

  async recalcular(pedidoId: string, precios: number[]): Promise<number> {
    this.tracer.counter('pedidos.recalculados').increment();

    return this.tracer.createSpan('pedidos.recalcular', async (span) => {
      span.addTags({ pedidoId });
      return precios.reduce((suma, precio) => suma + precio, 0);
    });
  }
}
