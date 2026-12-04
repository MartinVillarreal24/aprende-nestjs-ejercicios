import { McpModule } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { RiegoMcp } from './riego.mcp.js';

async function conectar() {
  const moduleRef = await Test.createTestingModule({
    imports: [McpModule.forRoot({ name: 'riego', version: '1.0.0' })],
    providers: [RiegoMcp],
  }).compile();
  return connectMcpClient(moduleRef);
}

describe('prompt-mcp', () => {
  it('el servidor publica el prompt con su argumento', async () => {
    const cliente = await conectar();

    const { prompts } = await cliente.listPrompts();

    expect(prompts.map((p) => p.name), 'Decora `plan()` con @Prompt({ name: \'plan-de-riego\', ... }).').toEqual(['plan-de-riego']);
    expect(prompts[0]?.arguments?.map((a) => a.name), 'El prompt debería declarar el argumento `planta`.').toEqual(['planta']);
    await cliente.close();
  });

  it('pedir el prompt devuelve un mensaje de usuario con la planta', async () => {
    const cliente = await conectar();

    const prompt = await cliente.getPrompt({ name: 'plan-de-riego', arguments: { planta: 'helecho' } }).catch((e: Error) => e);

    expect(prompt instanceof Error ? prompt.message : prompt.messages).toEqual([
      { role: 'user', content: { type: 'text', text: 'Escribe un plan de riego semanal para: helecho.' } },
    ]);
    await cliente.close();
  });
});
