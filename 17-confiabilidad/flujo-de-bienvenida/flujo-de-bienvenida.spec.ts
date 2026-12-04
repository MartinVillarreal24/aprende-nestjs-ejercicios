import { ManualWorkflowClock, WorkflowClient, WorkflowWorker, WorkflowsModule } from '@nestjs/workflows';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BienvenidaWorkflow, CorreoService } from './bienvenida.js';

describe('flujo-de-bienvenida', () => {
  let cliente: WorkflowClient;
  let worker: WorkflowWorker;
  let reloj: ManualWorkflowClock;
  let correo: CorreoService;
  let cerrar: () => Promise<void>;

  // A manual clock and no background worker: the test decides when time passes and when work runs.
  beforeEach(async () => {
    reloj = new ManualWorkflowClock();
    const moduleRef = await Test.createTestingModule({
      imports: [WorkflowsModule.forRoot({ clock: reloj, worker: false })],
      providers: [BienvenidaWorkflow, CorreoService],
    }).compile();
    await moduleRef.init();
    cliente = moduleRef.get(WorkflowClient);
    worker = moduleRef.get(WorkflowWorker);
    correo = moduleRef.get(CorreoService);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('el día 0 solo se envía la bienvenida y el flujo queda dormido', async () => {
    await cliente.start(BienvenidaWorkflow, { email: 'ana@ejemplo.test' }, { id: 'b-1' });
    await worker.drain();

    expect(correo.enviados, 'Al empezar solo debería salir la bienvenida; los consejos esperan 7 días.').toEqual(['Bienvenida -> ana@ejemplo.test']);
    expect((await cliente.getStatus('b-1'))?.status, 'El flujo debería estar suspended (dormido) esperando.').toBe('suspended');
  });

  it('a los 6 días todavía no hay consejos, a los 7 sí', async () => {
    await cliente.start(BienvenidaWorkflow, { email: 'ana@ejemplo.test' }, { id: 'b-1' });
    await worker.drain();

    await reloj.advance('6d');
    await worker.drain();
    expect(correo.enviados, 'A los 6 días todavía no deberían haber salido los consejos.').toHaveLength(1);

    await reloj.advance('1d');
    await worker.drain();
    expect(correo.enviados).toEqual(['Bienvenida -> ana@ejemplo.test', 'Consejos -> ana@ejemplo.test']);
    expect((await cliente.getStatus('b-1'))?.status).toBe('completed');
  });

  it('la bienvenida no se repite aunque el flujo se reanude', async () => {
    await cliente.start(BienvenidaWorkflow, { email: 'ana@ejemplo.test' }, { id: 'b-1' });
    await worker.drain();
    await reloj.advance('7d');
    await worker.drain();

    expect(
      correo.enviados.filter((c) => c.startsWith('Bienvenida')),
      'Al reanudar, el flujo vuelve a ejecutar run() desde arriba, pero un paso ya hecho no debe repetirse: envuélvelo en ctx.step.',
    ).toHaveLength(1);
    expect(await cliente.result('b-1')).toEqual(['Bienvenida', 'Consejos']);
  });
});
