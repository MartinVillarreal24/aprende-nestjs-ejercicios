import { McpModule } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { ClimaMcp } from './clima.mcp.js';

async function conectar() {
  const moduleRef = await Test.createTestingModule({
    imports: [McpModule.forRoot({ name: 'clima', version: '1.0.0' })],
    providers: [ClimaMcp],
  }).compile();
  return connectMcpClient(moduleRef);
}

describe('herramienta-mcp', () => {
  it('el cliente ve la herramienta con su descripción y su esquema', async () => {
    const cliente = await conectar();

    const { tools } = await cliente.listTools();
    const herramienta = tools.find((t) => t.name === 'convertir-temperatura');

    expect(herramienta, 'El servidor debería publicar \'convertir-temperatura\'.').toBeDefined();
    expect(herramienta?.description, 'Añade una `description`.').toBeTruthy();
    expect(Object.keys(herramienta?.inputSchema.properties ?? {}), 'El esquema de entrada debería declarar `celsius`.').toEqual(['celsius']);
    await cliente.close();
  });

  it('llamarla devuelve el texto convertido', async () => {
    const cliente = await conectar();

    const resultado = await cliente.callTool({ name: 'convertir-temperatura', arguments: { celsius: 30 } });

    expect(resultado.content, 'Con celsius: 30 debería devolver el texto \'86 °F\'.').toEqual([{ type: 'text', text: '86 °F' }]);
    await cliente.close();
  });

  it('una entrada que no cumple el esquema vuelve como error de herramienta', async () => {
    const cliente = await conectar();

    const resultado = await cliente.callTool({ name: 'convertir-temperatura', arguments: { celsius: 'caliente' } });

    expect(resultado.isError, 'Con `inputSchema`, un texto en lugar de un número debería rechazarse antes de ejecutar el método.').toBe(true);
    await cliente.close();
  });
});
