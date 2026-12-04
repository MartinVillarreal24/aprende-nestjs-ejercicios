import { AiModule } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { ChatController } from './chat.controller.js';

describe('chat-en-streaming', () => {
  it('POST /chat envía la respuesta como eventos de servidor, palabra a palabra', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: new FakeModel(['Riega los helechos a diario.']) } })],
      controllers: [ChatController],
    }).compile();
    const app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();

    const res = await fetch(`${url}/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pregunta: '¿Cómo cuido un helecho?' }),
    });
    const cuerpo = await res.text();
    await app.close();

    expect(res.headers.get('content-type'), 'La respuesta debería ser text/event-stream (server-sent events).').toContain(
      'text/event-stream',
    );
    const trozos = [...cuerpo.matchAll(/"type":"text-delta","id":"[^"]*","delta":"([^"]*)"/g)].map((m) => m[1]);
    expect(trozos.length, 'El texto debería llegar en varios trozos (`text-delta`), no de golpe.').toBeGreaterThan(1);
    expect(trozos.join('')).toBe('Riega los helechos a diario.');
  });
});
