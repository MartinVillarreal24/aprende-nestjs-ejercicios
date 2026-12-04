import { AiModule } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AsistenteService } from './asistente.service.js';

describe('primera-respuesta', () => {
  it('responder() devuelve el texto del modelo y le envía instrucciones y pregunta', async () => {
    const modelo = new FakeModel(['Los helechos prefieren la sombra.']);
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [AsistenteService],
    }).compile();

    const texto = await moduleRef.get(AsistenteService).responder('¿Cuánta luz necesita un helecho?');

    expect(modelo.calls, 'responder() debería llamar al modelo una sola vez.').toHaveLength(1);
    expect(texto, 'responder() debería devolver el `text` del resultado de generateText().').toBe(
      'Los helechos prefieren la sombra.',
    );
    expect(
      modelo.lastCall?.instructions,
      'Pasa `instructions: \'Responde siempre en una frase.\'` a generateText().',
    ).toBe('Responde siempre en una frase.');
    expect(modelo.lastCall?.lastUserMessage, 'Pasa la pregunta como `prompt`.').toBe(
      '¿Cuánta luz necesita un helecho?',
    );
  });
});
