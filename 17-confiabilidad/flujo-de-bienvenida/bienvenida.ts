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

  // TODO: el flujo tiene que ser:
  //   1. paso 'dia-0': enviar el correo 'Bienvenida'
  //   2. esperar 7 días (un temporizador duradero llamado 'espera')
  //   3. paso 'dia-7': enviar el correo 'Consejos'
  // y devolver la lista de asuntos enviados, en orden.
  async run(ctx: WorkflowContext, input: { email: string }) {
    this.correo.enviar('Bienvenida', input.email);
    this.correo.enviar('Consejos', input.email);
    return ['Bienvenida', 'Consejos'];
  }
}
