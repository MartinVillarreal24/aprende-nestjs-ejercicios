import { Injectable } from '@nestjs/common';
import { NonRetryableStepError, Workflow, type WorkflowContext, type WorkflowRunner } from '@nestjs/workflows';

@Injectable()
export class AlmacenService {
  reservadas: string[] = [];
  liberadas: string[] = [];

  reservar(pedido: string) {
    this.reservadas.push(pedido);
    return { reservaId: `reserva-${pedido}` };
  }

  liberar(reservaId: string) {
    this.liberadas.push(reservaId);
  }
}

@Injectable()
export class PagosService {
  cobrar(_pedido: string): never {
    throw new NonRetryableStepError('tarjeta rechazada');
  }
}

@Workflow('pedido', { version: 1 })
export class PedidoWorkflow implements WorkflowRunner<{ id: string }, string> {
  constructor(
    private readonly almacen: AlmacenService,
    private readonly pagos: PagosService,
  ) {}

  async run(ctx: WorkflowContext, input: { id: string }) {
    // TODO: si el flujo falla más adelante, la reserva debe deshacerse sola.
    // Añade una compensación a este paso que libere la reserva (almacen.liberar).
    const reserva = await ctx.step('reservar', () => this.almacen.reservar(input.id));

    await ctx.step('cobrar', () => this.pagos.cobrar(input.id));

    return reserva.reservaId;
  }
}
