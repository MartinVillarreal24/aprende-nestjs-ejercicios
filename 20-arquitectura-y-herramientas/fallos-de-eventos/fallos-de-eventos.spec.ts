import { EventBus } from '@nestjs/cqrs';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AvisosModule, PedidoCreadoEvent, RegistroDeFallos } from './avisos.js';

describe('fallos-de-eventos', () => {
  let moduleRef: TestingModule;

  beforeEach(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AvisosModule],
    }).compile();
    await moduleRef.init();
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('anota el fallo de un manejador de eventos', async () => {
    moduleRef.get(EventBus).publish(new PedidoCreadoEvent(1));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(
      moduleRef.get(RegistroDeFallos).fallos,
      'Debería quedar anotado "PedidoCreadoEvent: el servidor de correo no responde". Suscríbete a UnhandledExceptionBus en onModuleInit.',
    ).toEqual(['PedidoCreadoEvent: el servidor de correo no responde']);
  });

  it('anota un fallo por cada evento publicado', async () => {
    const eventos = moduleRef.get(EventBus);
    eventos.publish(new PedidoCreadoEvent(1));
    eventos.publish(new PedidoCreadoEvent(2));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(
      moduleRef.get(RegistroDeFallos).fallos,
      'Dos eventos fallidos deberían dejar dos anotaciones.',
    ).toHaveLength(2);
  });
});
