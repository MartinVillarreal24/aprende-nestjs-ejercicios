import { McpModule } from '@nestjs/mcp';
import { connectMcpClient } from '@nestjs/mcp/testing';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { PedidosMcp } from './pedidos.mcp.js';

async function conectar() {
  const moduleRef = await Test.createTestingModule({
    imports: [McpModule.forRoot({ name: 'pedidos', version: '1.0.0' })],
    providers: [PedidosMcp],
  }).compile();
  return connectMcpClient(moduleRef);
}

describe('error-legible', () => {
  it('un pedido que existe devuelve su estado', async () => {
    const cliente = await conectar();

    const resultado = await cliente.callTool({ name: 'estado-del-pedido', arguments: { id: 'p1' } });

    expect(resultado.content).toEqual([{ type: 'text', text: 'enviado' }]);
    await cliente.close();
  });

  it('un pedido que no existe devuelve un error con un mensaje que el modelo puede leer', async () => {
    const cliente = await conectar();

    const resultado = await cliente.callTool({ name: 'estado-del-pedido', arguments: { id: 'zz' } });

    expect(resultado.isError, 'El fallo de una herramienta llega como resultado con isError: true.').toBe(true);
    expect(
      JSON.stringify(resultado.content),
      'Lanza NotFoundException con el mensaje: un Error genérico se oculta como "Internal server error".',
    ).toContain('No existe el pedido zz');
    await cliente.close();
  });
});
