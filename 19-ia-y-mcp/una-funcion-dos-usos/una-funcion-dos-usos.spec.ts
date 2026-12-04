import { AiModule } from '@nestjs/ai';
import { FakeModel, callTool } from '@nestjs/ai/testing';
import { McpModule } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { SaludosTools } from './saludos.tools.js';

async function crear() {
  const moduleRef = await Test.createTestingModule({
    imports: [AiModule.forRoot({ models: { default: new FakeModel() } }), McpModule.forRoot({ name: 'saludos', version: '1.0.0' })],
    providers: [SaludosTools],
  }).compile();
  await moduleRef.init();
  return moduleRef;
}

describe('una-funcion-dos-usos', () => {
  it('el modelo de la aplicación sigue pudiendo llamarla', async () => {
    const moduleRef = await crear();

    expect(await callTool(moduleRef, 'saludar', { nombre: 'Ana' })).toBe('Hola, Ana');
  });

  it('un cliente MCP también puede llamarla', async () => {
    const moduleRef = await crear();
    const cliente = await connectMcpClient(moduleRef);

    const { tools } = await cliente.listTools();
    expect(tools.map((t) => t.name), 'El servidor MCP debería publicar \'saludar\': añade @Tool() al método.').toEqual(['saludar']);
    const resultado = await cliente.callTool({ name: 'saludar', arguments: { nombre: 'Luis' } });

    expect(resultado.content).toEqual([{ type: 'text', text: 'Hola, Luis' }]);
    await cliente.close();
  });
});
