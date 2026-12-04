import { AiModule } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AgenteService, RelojTools } from './agente.service.js';

describe('limite-de-pasos', () => {
  it('un modelo que nunca termina se corta a los 3 pasos', async () => {
    // Este modelo pide la hora una y otra vez, sin contestar nunca.
    const modelo = new FakeModel(() => ({ toolCalls: [{ name: 'hora' }] }));
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [AgenteService, RelojTools],
    }).compile();
    await moduleRef.init();

    const respuesta = await moduleRef.get(AgenteService).preguntar('¿Qué hora es?');

    expect(modelo.calls, 'El agente debería llamar al modelo como mucho 3 veces (`maxSteps: 3`).').toHaveLength(3);
    expect(respuesta.pasos).toBe(3);
    expect(respuesta.motivo, 'Al cortarse, el motivo de fin es \'tool-calls\'.').toBe('tool-calls');
  });

  it('un modelo que contesta a la primera usa un solo paso', async () => {
    const modelo = new FakeModel(['Son las diez.']);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [AgenteService, RelojTools],
    }).compile();
    await moduleRef.init();

    const respuesta = await moduleRef.get(AgenteService).preguntar('¿Qué hora es?');

    expect(respuesta).toEqual({ texto: 'Son las diez.', pasos: 1, motivo: 'stop' });
  });
});
