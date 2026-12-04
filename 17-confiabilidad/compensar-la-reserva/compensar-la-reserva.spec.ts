import { Test } from '@nestjs/testing';
import { WorkflowClient, WorkflowWorker, WorkflowsModule } from '@nestjs/workflows';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AlmacenService, PagosService, PedidoWorkflow } from './pedido.js';

describe('compensar-la-reserva', () => {
  let cliente: WorkflowClient;
  let worker: WorkflowWorker;
  let almacen: AlmacenService;
  let cerrar: () => Promise<void>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [WorkflowsModule.forRoot({ worker: false })],
      providers: [PedidoWorkflow, AlmacenService, PagosService],
    }).compile();
    await moduleRef.init();
    cliente = moduleRef.get(WorkflowClient);
    worker = moduleRef.get(WorkflowWorker);
    almacen = moduleRef.get(AlmacenService);
    cerrar = () => moduleRef.close();
  });

  afterEach(async () => {
    await cerrar();
  });

  it('si el cobro falla, el flujo termina en failed', async () => {
    await cliente.start(PedidoWorkflow, { id: 'A1' }, { id: 'pedido-A1' });
    await worker.drain();

    expect((await cliente.getStatus('pedido-A1'))?.status, 'Con la tarjeta rechazada el flujo debería acabar en failed.').toBe('failed');
    await expect(cliente.result('pedido-A1')).rejects.toThrow('tarjeta rechazada');
  });

  it('la reserva se libera al fallar el cobro', async () => {
    await cliente.start(PedidoWorkflow, { id: 'A1' }, { id: 'pedido-A1' });
    await worker.drain();

    expect(almacen.reservadas).toEqual(['A1']);
    expect(
      almacen.liberadas,
      'Tras fallar el cobro, el flujo debería haber liberado la reserva. ¿Añadiste `compensate` al paso "reservar"?',
    ).toEqual(['reserva-A1']);
  });
});
