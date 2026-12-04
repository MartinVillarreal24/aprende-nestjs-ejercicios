import { AiModule } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { ChatService } from './chat.service.js';

describe('historial-de-conversacion', () => {
  it('el modelo recibe todo el historial en cada mensaje', async () => {
    const modelo = new FakeModel(['Hola, Ana.', 'Te llamas Ana.']);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [ChatService],
    }).compile();
    const chat = moduleRef.get(ChatService);

    await chat.enviar('c1', 'Me llamo Ana');
    const segunda = await chat.enviar('c1', '¿Cómo me llamo?');

    expect(segunda).toBe('Te llamas Ana.');
    const mensajes = modelo.calls[1]?.options.prompt.filter((m) => m.role !== 'system');
    expect(
      mensajes?.map((m) => m.role),
      'En la segunda llamada el modelo debería recibir user, assistant y user (el historial completo).',
    ).toEqual(['user', 'assistant', 'user']);
  });

  it('guarda las respuestas del modelo en el historial', async () => {
    const modelo = new FakeModel(['Hola, Ana.']);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [ChatService],
    }).compile();
    const chat = moduleRef.get(ChatService);

    await chat.enviar('c1', 'Me llamo Ana');

    expect(chat.historial('c1').map((m) => m.role), 'El historial debería tener el mensaje del usuario y la respuesta.').toEqual([
      'user',
      'assistant',
    ]);
  });

  it('cada conversación tiene su propio historial', async () => {
    const modelo = new FakeModel(['Hola.', 'Hola otra vez.']);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [ChatService],
    }).compile();
    const chat = moduleRef.get(ChatService);

    await chat.enviar('c1', 'Soy Ana');
    await chat.enviar('c2', 'Soy Luis');

    expect(modelo.calls[1]?.options.prompt.filter((m) => m.role === 'user')).toHaveLength(1);
    expect(chat.historial('c1')).toHaveLength(2);
    expect(chat.historial('c2')).toHaveLength(2);
  });
});
