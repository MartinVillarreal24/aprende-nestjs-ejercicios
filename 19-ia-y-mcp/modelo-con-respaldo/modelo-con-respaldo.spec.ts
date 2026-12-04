import { AiModule, AiService } from '@nestjs/ai';
import { FakeModel, providerError } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { opcionesIa } from './ia.config.js';

async function crear(principal: FakeModel, respaldo: FakeModel) {
  const moduleRef = await Test.createTestingModule({
    imports: [AiModule.forRoot(opcionesIa(principal, respaldo))],
  }).compile();
  return moduleRef.get(AiService);
}

describe('modelo-con-respaldo', () => {
  it('si el principal falla en todos sus intentos, responde el respaldo', async () => {
    const principal = new FakeModel([providerError(529), providerError(529)]);
    const respaldo = new FakeModel(['Respuesta del respaldo.']);
    const ai = await crear(principal, respaldo);

    const resultado = await ai.generateText({ prompt: 'hola' }).catch((error: Error) => error);

    expect(
      resultado instanceof Error ? resultado.message : resultado.text,
      'Con `fallback: \'respaldo\'` el modelo de reserva debería contestar cuando el principal falla.',
    ).toBe('Respuesta del respaldo.');
    expect(principal.calls, 'El principal debería intentarse 2 veces (`retry.attempts: 2`).').toHaveLength(2);
    expect(respaldo.calls, 'El respaldo debería recibir una sola llamada.').toHaveLength(1);
  });

  it('si el principal responde, el respaldo no se usa', async () => {
    const principal = new FakeModel(['Respuesta principal.']);
    const respaldo = new FakeModel(['Respuesta del respaldo.']);
    const ai = await crear(principal, respaldo);

    const resultado = await ai.generateText({ prompt: 'hola' });

    expect(resultado.text).toBe('Respuesta principal.');
    expect(respaldo.calls, 'El respaldo no debería recibir llamadas si el principal funciona.').toHaveLength(0);
  });
});
