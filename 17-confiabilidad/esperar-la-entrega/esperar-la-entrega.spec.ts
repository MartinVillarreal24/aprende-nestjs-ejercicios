import { Test } from '@nestjs/testing';
import { ManualWorkflowClock, WorkflowClient, WorkflowWorker, WorkflowsModule } from '@nestjs/workflows';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AvisosService, SeguimientoWorkflow, entregado } from './entrega.js';

describe('esperar-la-entrega', () => {
  let cliente: WorkflowClient;
  let worker: WorkflowWorker;
  let reloj: ManualWorkflowClock;
  let cerrar: () => Promise<void>;

  beforeEach(async () => {
    reloj = new ManualWorkflowClock();
    const moduleRef = await Test.createTestingModule({
      imports: [WorkflowsModule.forRoot({ clock: reloj, worker: false })],
      providers: [SeguimientoWorkflow, AvisosService],
    }).compile();
    await moduleRef.init();
    cliente = moduleRef.get(WorkflowClient);
    worker = moduleRef.get(WorkflowWorker);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('con la señal de entrega el flujo termina como "entregado"', async () => {
    await cliente.start(SeguimientoWorkflow, { pedido: 'P1' }, { id: 'seg-P1' });
    await worker.drain();
    expect((await cliente.getStatus('seg-P1'))?.status, 'El flujo debería quedarse esperando la entrega (suspended).').toBe('suspended');

    await cliente.signal(entregado, { firmadoPor: 'Ana' }, { key: 'P1' });
    await worker.drain();

    expect(await cliente.result('seg-P1')).toBe('entregado');
  });

  it('una señal de otro pedido no cuenta', async () => {
    await cliente.start(SeguimientoWorkflow, { pedido: 'P1' }, { id: 'seg-P1' });
    await worker.drain();

    await cliente.signal(entregado, { firmadoPor: 'Luis' }, { key: 'P2' });
    await worker.drain();

    expect((await cliente.getStatus('seg-P1'))?.status, 'La entrega de P2 no debería despertar el seguimiento de P1: usa el pedido como `key`.').toBe('suspended');
  });

  it('si pasan 3 días sin entrega, termina como "sin-confirmar"', async () => {
    await cliente.start(SeguimientoWorkflow, { pedido: 'P1' }, { id: 'seg-P1' });
    await worker.drain();

    await reloj.advance('3d');
    await worker.drain();

    expect(await cliente.result('seg-P1'), 'Pasado el plazo de 3 días, el flujo debería terminar con "sin-confirmar".').toBe('sin-confirmar');
  });
});
