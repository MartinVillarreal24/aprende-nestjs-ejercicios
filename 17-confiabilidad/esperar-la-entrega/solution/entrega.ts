import { Injectable } from '@nestjs/common';
import { Workflow, WorkflowSignal, type WorkflowContext, type WorkflowRunner } from '@nestjs/workflows';

// The carrier tells us when a parcel is delivered.
export const entregado = new WorkflowSignal<{ firmadoPor: string }>('paquete.entregado');

@Injectable()
export class AvisosService {
  avisos: string[] = [];

  avisar(mensaje: string) {
    this.avisos.push(mensaje);
  }
}

@Workflow('seguimiento', { version: 1 })
export class SeguimientoWorkflow implements WorkflowRunner<{ pedido: string }, string> {
  constructor(private readonly avisos: AvisosService) {}

  async run(ctx: WorkflowContext, input: { pedido: string }) {
    await ctx.step('enviar', () => this.avisos.avisar(`enviado ${input.pedido}`));
    const firma = await ctx.waitForSignal('entrega', entregado, { key: input.pedido, timeout: '3d' });
    return firma ? 'entregado' : 'sin-confirmar';
  }
}
