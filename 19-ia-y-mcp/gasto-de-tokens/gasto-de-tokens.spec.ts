import { AiModule } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { InformeService } from './informe.service.js';

describe('gasto-de-tokens', () => {
  it('responder() devuelve el texto y los tokens totales', async () => {
    const modelo = new FakeModel([{ text: 'Riega una vez por semana.', usage: { inputTokens: 120, outputTokens: 30 } }]);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [InformeService],
    }).compile();

    const respuesta = await moduleRef.get(InformeService).responder('¿Cada cuánto riego?');

    expect(respuesta.texto, '`texto` debería ser el `text` del resultado.').toBe('Riega una vez por semana.');
    expect(respuesta.tokens, '`tokens` debería ser `usage.totalTokens` (entrada + salida = 150).').toBe(150);
  });
});
