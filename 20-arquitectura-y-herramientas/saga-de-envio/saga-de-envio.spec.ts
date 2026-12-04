import { EventBus } from '@nestjs/cqrs';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { enviados, EnviosModule, PedidoPagadoEvent } from './envios.js';

describe('saga-de-envio', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    enviados.length = 0;
    moduleRef = await Test.createTestingModule({
      imports: [EnviosModule],
    }).compile();
    await moduleRef.init();
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('un pedido pagado produce un envío con el mismo id', async () => {
    moduleRef.get(EventBus).publish(new PedidoPagadoEvent(7));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(
      enviados,
      'Al publicar PedidoPagadoEvent(7), la saga debería emitir EnviarPedidoCommand(7) y el manejador anotarlo.',
    ).toEqual([7]);
  });

  it('cada pedido pagado produce su propio envío', async () => {
    const eventos = moduleRef.get(EventBus);
    eventos.publish(new PedidoPagadoEvent(1));
    eventos.publish(new PedidoPagadoEvent(2));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(
      enviados,
      'Dos pedidos pagados deberían producir dos envíos: [1, 2].',
    ).toEqual([1, 2]);
  });
});
