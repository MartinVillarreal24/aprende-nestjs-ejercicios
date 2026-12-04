import { Injectable } from '@nestjs/common';
import { AgentFunction, AiModule, AiService } from '@nestjs/ai';
import { FakeModel } from '@nestjs/ai/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { guion } from './guion.js';

const consultas: string[] = [];

@Injectable()
class PedidosTools {
  @AgentFunction({
    name: 'estado-pedido',
    description: 'Estado de un pedido.',
    inputSchema: z.object({ pedido: z.string() }),
  })
  estado({ pedido }: { pedido: string }) {
    consultas.push(pedido);
    return { pedido, estado: 'enviado' };
  }
}

describe('guion-del-modelo', () => {
  it('el guion hace que el agente consulte el pedido y conteste con su estado', async () => {
    consultas.length = 0;
    const modelo = new FakeModel(guion());
    const moduleRef = await Test.createTestingModule({
      imports: [AiModule.forRoot({ models: { default: modelo } })],
      providers: [PedidosTools],
    }).compile();
    await moduleRef.init();

    const resultado = await moduleRef
      .get(AiService)
      .generateText({ prompt: '¿Dónde está mi pedido p1?', tools: ['estado-pedido'] })
      .catch((e: Error) => e);

    expect(consultas, 'El primer paso del guion debería pedir estado-pedido con { pedido: \'p1\' }.').toEqual(['p1']);
    expect(resultado instanceof Error ? resultado.message : resultado.text, 'El segundo paso debería contestar con el estado que devolvió la herramienta.').toBe(
      'El pedido p1 está enviado.',
    );
    expect(modelo.calls, 'Deberían ser dos llamadas al modelo: una que pide la herramienta y otra que contesta.').toHaveLength(2);
  });
});
