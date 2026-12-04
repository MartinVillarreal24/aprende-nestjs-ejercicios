import { Injectable } from '@nestjs/common';
import { Workflow, type WorkflowContext, type WorkflowRunner } from '@nestjs/workflows';

@Injectable()
export class CorreoService {
  enviados: string[] = [];

  enviar(asunto: string, para: string) {
    this.enviados.push(`${asunto} -> ${para}`);
  }
}

@Workflow('bienvenida', { version: 1 })
export class BienvenidaWorkflow implements WorkflowRunner<{ email: string }, string[]> {
  constructor(private readonly correo: CorreoService) {}

  async run(ctx: WorkflowContext, input: { email: string }) {
    const asuntos: string[] = [];
    asuntos.push(
      await ctx.step('dia-0', () => {
        this.correo.enviar('Bienvenida', input.email);
        return 'Bienvenida';
      }),
    );
    await ctx.sleep('espera', '7d');
    asuntos.push(
      await ctx.step('dia-7', () => {
        this.correo.enviar('Consejos', input.email);
        return 'Consejos';
      }),
    );
    return asuntos;
  }
}
